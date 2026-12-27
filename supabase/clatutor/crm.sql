-- Staff access to CLATutor's leads, for the CRM at /crm. Run after leads.sql.
-- This project is shared with IPM Careers, whose students also sign in to it, so being signed in is not enough:
-- every function below checks that the person signed in with Google using an email on clatutor.staff.
create table clatutor.staff (
  position integer primary key,
  name text not null unique check (name <> ''),
  branch text not null default '',
  email text unique check (email = lower(btrim(email)) and email <> ''),
  role text not null default 'member' check (role in ('admin', 'member'))
);
create table clatutor.crm_settings (
  id boolean primary key default true check (id),
  sources jsonb not null
);
insert into clatutor.crm_settings (sources) values
  ('["Website","Walk-in","WhatsApp","Phone call","Instagram","YouTube","Google","School workshop","Referral"]');

alter table clatutor.staff enable row level security;
alter table clatutor.crm_settings enable row level security;
revoke all on clatutor.staff, clatutor.crm_settings from public, anon, authenticated;

-- The signed-in staff member. Refuses everyone else.
create function clatutor.crm_staff() returns clatutor.staff
language plpgsql stable security definer set search_path = ''
as $$
declare me clatutor.staff;
begin
  select s.* into me from clatutor.staff s
    join auth.identities i on i.provider = 'google' and lower(i.identity_data->>'email') = s.email
    where i.user_id = auth.uid()
    limit 1;
  if me.position is null then raise exception 'not on the CRM team' using errcode = '42501'; end if;
  return me;
end $$;

-- Admins see every lead. Members see their own and those nobody has taken yet.
create function clatutor.crm_can_see(me clatutor.staff, assigned_to text) returns boolean
language sql immutable set search_path = ''
as $$ select me.role = 'admin' or assigned_to in ('', me.name) $$;

create function public.clatutor_crm_session() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare me clatutor.staff := clatutor.crm_staff();
begin
  return jsonb_build_object('name', me.name, 'email', me.email, 'role', me.role);
end $$;

create function public.clatutor_crm_leads(first integer default 0, how_many integer default 1000) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare me clatutor.staff := clatutor.crm_staff();
begin
  return coalesce((
    select jsonb_agg(to_jsonb(page) order by page.created_at, page.id) from (
      select l.* from clatutor.leads l
      where clatutor.crm_can_see(me, l.assigned_to)
      order by l.created_at, l.id
      offset greatest(first, 0) limit least(greatest(how_many, 0), 1000)
    ) page), '[]'::jsonb);
end $$;

-- Saves only the fields that changed. New history entries are added to what is stored, so an enquiry that
-- arrives from the website while a counsellor is typing is never lost.
create function public.clatutor_crm_save_lead(lead_id text, changes jsonb, additions jsonb default '{}') returns void
language plpgsql security definer set search_path = ''
as $$
declare
  me clatutor.staff := clatutor.crm_staff();
  fields constant text[] := array['name','phone','email','exam','exam_year','class','city','state','centre','source','parent',
    'stage','score','score_label','score_reason','notes','assigned_to','created_at','follow_up_at','follow_up_note','fee_amount',
    'payment_link','payment_pending_at','enrolled_at','zombie_resurrected','zombie_attempts','last_zombie_at'];
  lists constant text[] := array['conversations','sent_messages','call_transcripts','remarks'];
  before clatutor.leads;
  after jsonb;
  list text;
  cols text;
begin
  if coalesce(lead_id, '') = '' or length(lead_id) > 64 or length(changes::text) + length(additions::text) > 500000 then
    raise exception 'invalid lead' using errcode = '22023';
  end if;

  insert into clatutor.leads (id, assigned_to, user_id)
    values (lead_id, coalesce(changes->>'assigned_to', ''), auth.uid()::text) on conflict (id) do nothing;
  select * into strict before from clatutor.leads where id = lead_id for update;
  if before.created_at > 0 and not clatutor.crm_can_see(me, before.assigned_to) then
    raise exception 'this lead belongs to another counsellor' using errcode = '42501';
  end if;

  after := to_jsonb(before) || coalesce((
    select jsonb_object_agg(key, value) from jsonb_each(changes) where key = any (fields) and value <> 'null'::jsonb), '{}'::jsonb);
  if before.created_at = 0 then
    after := after || jsonb_build_object('created_at', (extract(epoch from now()) * 1000)::bigint)
      || case when (changes->>'created_at')::bigint > 0 then jsonb_build_object('created_at', changes->'created_at') else '{}'::jsonb end;
  end if;
  foreach list in array lists loop
    if jsonb_typeof(additions->list) = 'array' then
      after := jsonb_set(after, array[list], (after->list) || (additions->list));
    end if;
  end loop;

  select string_agg(quote_ident(f), ', ') into cols from unnest(fields || lists) f;
  execute format('update clatutor.leads set (%1$s) = (select %1$s from jsonb_populate_record(null::clatutor.leads, $1)) where id = $2', cols)
    using after, lead_id;
end $$;

create function public.clatutor_crm_delete_lead(lead_id text) returns void
language plpgsql security definer set search_path = ''
as $$
declare me clatutor.staff := clatutor.crm_staff();
begin
  if me.role <> 'admin' then raise exception 'only an admin can delete a lead' using errcode = '42501'; end if;
  delete from clatutor.leads where id = lead_id;
end $$;

-- Only admins see other people's email addresses.
create function public.clatutor_crm_settings() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare me clatutor.staff := clatutor.crm_staff();
begin
  return jsonb_build_object(
    'sources', (select s.sources from clatutor.crm_settings s),
    'team', (select jsonb_agg(jsonb_build_object('name', s.name, 'branch', s.branch, 'role', s.role,
        'email', case when me.role = 'admin' or s.position = me.position then coalesce(s.email, '') else '' end) order by s.position)
      from clatutor.staff s));
end $$;

-- Changing the team here is what gives someone access to the CRM, or takes it away.
create function public.clatutor_crm_save_settings(team jsonb, sources jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
declare me clatutor.staff := clatutor.crm_staff();
begin
  if me.role <> 'admin' then raise exception 'only an admin can change settings' using errcode = '42501'; end if;
  if jsonb_typeof(team) <> 'array' or jsonb_typeof(sources) <> 'array' or jsonb_array_length(team) > 200 or length(sources::text) > 10000 then
    raise exception 'invalid settings' using errcode = '22023';
  end if;
  lock table clatutor.staff in share row exclusive mode;
  delete from clatutor.staff where position is not null;
  insert into clatutor.staff (position, name, branch, email, role)
    select n, left(btrim(m->>'name'), 80), left(coalesce(m->>'branch', ''), 80), nullif(lower(btrim(coalesce(m->>'email', ''))), ''),
      case when m->>'role' = 'admin' then 'admin' else 'member' end
    from jsonb_array_elements(team) with ordinality as t(m, n);
  if not exists (select 1 from clatutor.staff s where s.email = me.email and s.role = 'admin') then
    raise exception 'you cannot remove your own admin access' using errcode = '22023';
  end if;
  update clatutor.crm_settings s set sources = clatutor_crm_save_settings.sources where s.id;
end $$;

revoke execute on function clatutor.crm_staff(), clatutor.crm_can_see(clatutor.staff, text) from public, anon, authenticated;
revoke execute on function public.clatutor_crm_session(), public.clatutor_crm_leads(integer, integer),
  public.clatutor_crm_save_lead(text, jsonb, jsonb), public.clatutor_crm_delete_lead(text), public.clatutor_crm_settings(),
  public.clatutor_crm_save_settings(jsonb, jsonb) from public, anon;
grant execute on function public.clatutor_crm_session(), public.clatutor_crm_leads(integer, integer),
  public.clatutor_crm_save_lead(text, jsonb, jsonb), public.clatutor_crm_delete_lead(text), public.clatutor_crm_settings(),
  public.clatutor_crm_save_settings(jsonb, jsonb) to authenticated;
