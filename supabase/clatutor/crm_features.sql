-- The rest of the CRM: follow-up progress and pausing, a counsellor and a call time for each new enquiry,
-- merging duplicates, and leads from ad forms. Run after crm.sql and follow_ups.sql.
alter table clatutor.crm_settings
  add column default_assignee text not null default '',
  add column follow_ups_on boolean not null default true,
  add column inbound_key text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
alter table clatutor.follow_up_prefs add column paused_at bigint;

-- 1. New enquiries -----------------------------------------------------------------------------------------

-- 15 minutes from now between 9 am and 8 pm in India, otherwise 10 am on the next morning.
create function clatutor.first_call_at() returns bigint language sql volatile set search_path = ''
as $$
  select case
    when extract(hour from t) between 9 and 19 then clatutor.now_ms() + 900000
    else (extract(epoch from (date_trunc('day', t) + case when extract(hour from t) >= 20 then interval '34 hours' else interval '10 hours' end)
      at time zone 'Asia/Kolkata') * 1000)::bigint end
  from (select clock_timestamp() at time zone 'Asia/Kolkata' as t) now_in_india $$;

-- An entry the website adds each time somebody enquires. The rest of a chat is not a new enquiry.
create function clatutor.is_enquiry(entry jsonb) returns boolean language sql immutable set search_path = ''
as $$ select entry->>'type' = 'system' and entry->>'channel' = 'Web' and entry->>'due' is null
  and entry->>'content' ~ ' on (/|the website)' and entry->>'content' not like '%chat, continued%' $$;

create function clatutor.on_enquiry() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  asked text;
begin
  if tg_op = 'INSERT' then
    if new.created_at > 0 and new.follow_up_at = 0 and exists (select 1 from jsonb_array_elements(new.conversations) c where clatutor.is_enquiry(c)) then
      new.follow_up_at := clatutor.first_call_at();
      new.follow_up_note := 'New enquiry: make the first call';
      if new.assigned_to = '' then
        new.assigned_to := coalesce((select s.name from clatutor.staff s join clatutor.crm_settings c on c.default_assignee = s.name), '');
      end if;
    end if;
    return new;
  end if;

  if jsonb_array_length(new.conversations) <= jsonb_array_length(old.conversations) or new.stage = 'Enrolled'
    or current_setting('clatutor.merging', true) = 'on' then return new; end if;
  select c->>'content' into asked from jsonb_array_elements(new.conversations) with ordinality t(c, n)
    where n > jsonb_array_length(old.conversations) and clatutor.is_enquiry(c) order by n desc limit 1;
  if asked is null then return new; end if;
  -- A call that is already due, or due sooner, stays as the counsellor set it.
  if new.follow_up_at = 0 or new.follow_up_at > clatutor.first_call_at() or new.stage in ('Closed', 'Dead') then
    new.follow_up_note := left('Asked again: ' || asked || case when old.follow_up_at > 0 and old.follow_up_note <> '' then ' (before that: ' || old.follow_up_note || ')' else '' end, 300);
    new.follow_up_at := clatutor.first_call_at();
  end if;
  if new.stage in ('Closed', 'Dead') then
    new.conversations := new.conversations || jsonb_build_array(jsonb_build_object('type', 'system', 'channel', 'CRM',
      'timestamp', clatutor.now_ms(), 'content', 'Reopened, because they enquired again (was ' || new.stage || ')'));
    new.stage := 'New Lead';
  end if;
  return new;
end $$;
create trigger on_enquiry before insert or update of conversations on clatutor.leads
  for each row execute function clatutor.on_enquiry();

-- Ad forms (Google Ads, or Meta through Zapier) come in through the website with the key shown in Settings.
create function public.clatutor_inbound_lead(key text, lead jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from clatutor.crm_settings s where s.inbound_key = key) then raise exception 'not allowed' using errcode = '42501'; end if;
  if lead is not null and lead <> 'null'::jsonb then perform public.clatutor_capture_lead(lead); end if; -- no lead: only a test of the key
end $$;

-- 2. Follow-ups --------------------------------------------------------------------------------------------

-- What each student has been sent, for the students this person may see.
create function public.clatutor_crm_follow_ups() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare me clatutor.staff := clatutor.crm_staff();
begin
  return coalesce((select jsonb_object_agg(l.id, jsonb_build_object(
      'email_start', p.email_start, 'whatsapp_start', p.whatsapp_start, 'paused_at', p.paused_at, 'replied_at', p.replied_at,
      'whatsapp_off_at', p.whatsapp_off_at,
      'email_off_at', (select min(o.email_off_at) from clatutor.follow_up_prefs o join clatutor.leads ol on ol.id = o.lead_id
        where o.lead_id = l.id or (l.email <> '' and lower(ol.email) = lower(l.email))),
      'sent', coalesce((select jsonb_agg(jsonb_build_object('channel', f.channel, 'step', f.step, 'subject', f.subject,
          'status', f.status, 'error', f.error, 'at', f.sent_at) order by f.sent_at)
        from clatutor.follow_ups f where f.lead_id = l.id and f.channel <> 'Alert'), '[]'::jsonb)))
    from clatutor.leads l join clatutor.follow_up_prefs p on p.lead_id = l.id
    where clatutor.crm_can_see(me, l.assigned_to)), '{}'::jsonb);
end $$;

-- The lead, if this person may see it.
create function clatutor.crm_visible(me clatutor.staff, wanted text) returns clatutor.leads
language plpgsql stable security definer set search_path = ''
as $$
declare found_lead clatutor.leads;
begin
  select * into found_lead from clatutor.leads l where l.id = wanted;
  if found_lead.id is null or not clatutor.crm_can_see(me, found_lead.assigned_to) then
    raise exception 'this lead belongs to another counsellor, or was deleted' using errcode = '42501';
  end if;
  return found_lead;
end $$;

create function public.clatutor_crm_lead(lead_id text) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$ begin return to_jsonb(clatutor.crm_visible(clatutor.crm_staff(), lead_id)); end $$;

create function public.clatutor_crm_pause(lead_id text, paused boolean) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform clatutor.crm_visible(clatutor.crm_staff(), $1);
  insert into clatutor.follow_up_prefs as p (lead_id, paused_at) values ($1, case when $2 then clatutor.now_ms() end)
    on conflict on constraint follow_up_prefs_pkey do update set paused_at = excluded.paused_at;
end $$;

-- For an email that a counsellor writes: the address, their unsubscribe link, and whether they have opted out.
create function public.clatutor_crm_email_target(lead_id text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare target clatutor.leads := clatutor.crm_visible(clatutor.crm_staff(), $1);
begin
  insert into clatutor.follow_up_prefs (lead_id) values ($1) on conflict do nothing;
  return jsonb_build_object('email', target.email,
    'token', (select p.token from clatutor.follow_up_prefs p where p.lead_id = $1),
    'opted_out', exists (select 1 from clatutor.follow_up_prefs o join clatutor.leads ol on ol.id = o.lead_id
      where o.email_off_at is not null and lower(ol.email) = lower(target.email)));
end $$;

-- The same as in follow_ups.sql, with one more condition: not paused, for this student or for everyone.
create or replace function public.clatutor_follow_up_candidates(key text, channel text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
#variable_conflict use_variable
declare
  now_ms bigint := clatutor.now_ms();
  day_ms bigint := 86400000;
  result jsonb;
begin
  perform clatutor.check_follow_up_key(key);
  if channel not in ('Email', 'WhatsApp') then raise exception 'unknown channel'; end if;

  -- A series begins the first time a lead can be reached. Enquiries older than 30 days do not start one, and
  -- neither do people whom staff added by hand: the messages say that the person asked on the website.
  insert into clatutor.follow_up_prefs as p (lead_id, email_start, whatsapp_start)
    select l.id, case when channel = 'Email' then now_ms end, case when channel = 'WhatsApp' then now_ms end
    from clatutor.leads l
    where l.created_at > now_ms - 30 * day_ms and (channel = 'WhatsApp' or l.email <> '')
      and l.conversations @> '[{"type": "system", "channel": "Web"}]'
  on conflict (lead_id) do update set
    email_start = coalesce(p.email_start, excluded.email_start),
    whatsapp_start = coalesce(p.whatsapp_start, excluded.whatsapp_start)
  where (channel = 'Email' and p.email_start is null) or (channel = 'WhatsApp' and p.whatsapp_start is null);

  select coalesce(jsonb_agg(row_to_json(c) order by c.start, c.created_at), '[]'::jsonb) into result from (
    select l.id, l.name, l.phone, l.email, l.class, l.centre, l.created_at, p.token,
      case when channel = 'Email' then p.email_start else p.whatsapp_start end as start,
      coalesce((select jsonb_agg(jsonb_build_object('step', f.step, 'at', f.sent_at, 'status', f.status))
        from clatutor.follow_ups f where f.lead_id = l.id and f.channel = channel), '[]'::jsonb) as history
    from clatutor.leads l join clatutor.follow_up_prefs p on p.lead_id = l.id
    where l.stage not in ('Enrolled', 'Closed', 'Dead')
      and p.paused_at is null and (select s.follow_ups_on from clatutor.crm_settings s)
      and case when channel = 'Email'
        then l.email <> '' and p.email_start > now_ms - 60 * day_ms and not exists (
          -- An address that opted out stays out, even on another enquiry.
          select 1 from clatutor.follow_up_prefs o join clatutor.leads ol on ol.id = o.lead_id
          where o.email_off_at is not null and lower(ol.email) = lower(l.email))
        else p.whatsapp_start > now_ms - 14 * day_ms and p.whatsapp_off_at is null and p.replied_at is null end
    order by start, l.created_at limit 2000
  ) c;

  return jsonb_build_object(
    'leads', result,
    'last_day', (select count(*) from clatutor.follow_ups f where f.channel = channel and f.status in ('sending', 'sent', 'failed') and f.sent_at > now_ms - day_ms),
    'last_month', (select count(*) from clatutor.follow_ups f where f.channel = channel and f.status = 'sent' and f.sent_at > now_ms - 30 * day_ms)
  );
end $$;

create or replace function public.clatutor_follow_up_claim(key text, lead text, channel text, step integer, subject text) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  taken bigint;
begin
  perform clatutor.check_follow_up_key(key);
  insert into clatutor.follow_ups (lead_id, channel, step, subject, sent_at)
    select l.id, $3, $4, left($5, 200), clatutor.now_ms()
    from clatutor.leads l left join clatutor.follow_up_prefs p on p.lead_id = l.id
    where l.id = $2 and ($3 = 'Alert' or l.stage not in ('Enrolled', 'Closed', 'Dead')
      and p.paused_at is null and (select s.follow_ups_on from clatutor.crm_settings s)
      and case when $3 = 'Email' then p.email_off_at is null else p.whatsapp_off_at is null and p.replied_at is null end)
  on conflict do nothing
  returning id into taken;
  return taken is not null;
end $$;

-- 3. Duplicates --------------------------------------------------------------------------------------------

-- Moves everything from one lead into another and deletes the first. What the kept lead already says is not changed.
create function public.clatutor_crm_merge_leads(keep_id text, drop_id text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  me clatutor.staff := clatutor.crm_staff();
  k clatutor.leads;
  d clatutor.leads;
  other text;
begin
  if me.role <> 'admin' then raise exception 'only an admin can merge leads' using errcode = '42501'; end if;
  if keep_id = drop_id then raise exception 'choose two different leads' using errcode = '22023'; end if;
  perform 1 from clatutor.leads where id in (keep_id, drop_id) order by id for update;
  select * into strict k from clatutor.leads where id = keep_id;
  select * into strict d from clatutor.leads where id = drop_id;
  other := concat_ws(', ', case when k.phone <> '' then nullif(nullif(d.phone, k.phone), '') end,
    case when k.email <> '' then nullif(nullif(lower(d.email), lower(k.email)), '') end);

  perform set_config('clatutor.merging', 'on', true); -- old enquiries are not new ones
  update clatutor.leads set
    name = coalesce(nullif(k.name, ''), d.name), phone = coalesce(nullif(k.phone, ''), d.phone), email = coalesce(nullif(k.email, ''), d.email),
    exam_year = coalesce(nullif(k.exam_year, ''), d.exam_year), class = coalesce(nullif(k.class, ''), d.class),
    city = coalesce(nullif(k.city, ''), d.city), state = coalesce(nullif(k.state, ''), d.state), centre = coalesce(nullif(k.centre, ''), d.centre),
    parent = coalesce(nullif(k.parent, ''), d.parent), assigned_to = coalesce(nullif(k.assigned_to, ''), d.assigned_to),
    notes = concat_ws(E'\n', nullif(k.notes, ''), nullif(d.notes, ''), case when other <> '' then 'Also: ' || other end),
    created_at = least(k.created_at, d.created_at),
    follow_up_at = case when k.follow_up_at > 0 then k.follow_up_at else d.follow_up_at end,
    follow_up_note = case when k.follow_up_at > 0 then k.follow_up_note else d.follow_up_note end,
    fee_amount = greatest(k.fee_amount, d.fee_amount), payment_link = coalesce(nullif(k.payment_link, ''), d.payment_link),
    conversations = (select coalesce(jsonb_agg(c order by (c->>'timestamp')::bigint), '[]') from jsonb_array_elements(k.conversations || d.conversations) c),
    remarks = (select coalesce(jsonb_agg(c order by (c->>'date')::bigint), '[]') from jsonb_array_elements(k.remarks || d.remarks) c),
    call_transcripts = (select coalesce(jsonb_agg(c order by (c->>'date')::bigint), '[]') from jsonb_array_elements(k.call_transcripts || d.call_transcripts) c),
    sent_messages = k.sent_messages || d.sent_messages
  where id = keep_id;
  perform set_config('clatutor.merging', 'off', true);

  -- Messages already sent still count, and an opt-out on either lead holds.
  update clatutor.follow_ups f set lead_id = keep_id where f.lead_id = drop_id
    and not exists (select 1 from clatutor.follow_ups g where g.lead_id = keep_id and g.channel = f.channel and g.step = f.step);
  insert into clatutor.follow_up_prefs as p (lead_id, email_start, whatsapp_start, email_off_at, whatsapp_off_at, replied_at, paused_at)
    select keep_id, x.email_start, x.whatsapp_start, x.email_off_at, x.whatsapp_off_at, x.replied_at, x.paused_at
    from clatutor.follow_up_prefs x where x.lead_id = drop_id
    on conflict (lead_id) do update set email_start = coalesce(p.email_start, excluded.email_start),
      whatsapp_start = coalesce(p.whatsapp_start, excluded.whatsapp_start), email_off_at = coalesce(p.email_off_at, excluded.email_off_at),
      whatsapp_off_at = coalesce(p.whatsapp_off_at, excluded.whatsapp_off_at), replied_at = coalesce(p.replied_at, excluded.replied_at),
      paused_at = coalesce(p.paused_at, excluded.paused_at);
  insert into clatutor.follow_ups (lead_id, channel, step, subject, status, sent_at)
    select keep_id, 'Alert', count(*), 'Merged', 'skipped', clatutor.now_ms() from clatutor.leads l, jsonb_array_elements(l.conversations) c
    where l.id = keep_id and c->>'type' = 'system' and c->>'channel' = 'Web' having count(*) > 0
    on conflict do nothing;
  delete from clatutor.leads where id = drop_id;
end $$;

-- 4. Settings ----------------------------------------------------------------------------------------------

create or replace function public.clatutor_crm_settings() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare me clatutor.staff := clatutor.crm_staff();
begin
  return (select jsonb_build_object('sources', s.sources, 'default_assignee', s.default_assignee, 'follow_ups_on', s.follow_ups_on,
      'inbound_key', case when me.role = 'admin' then s.inbound_key else '' end) from clatutor.crm_settings s)
    || jsonb_build_object('team', (select jsonb_agg(jsonb_build_object('name', s.name, 'branch', s.branch, 'role', s.role,
        'email', case when me.role = 'admin' or s.position = me.position then coalesce(s.email, '') else '' end) order by s.position)
      from clatutor.staff s));
end $$;

-- Changes only the switches. The team and sources are saved by clatutor_crm_save_settings.
create function public.clatutor_crm_save_switches(default_assignee text, follow_ups_on boolean) returns void
language plpgsql security definer set search_path = ''
as $$
declare me clatutor.staff := clatutor.crm_staff();
begin
  if me.role <> 'admin' then raise exception 'only an admin can change settings' using errcode = '42501'; end if;
  update clatutor.crm_settings s set
    default_assignee = coalesce((select t.name from clatutor.staff t where t.name = $1), ''),
    follow_ups_on = coalesce($2, s.follow_ups_on)
  where s.id;
end $$;

revoke execute on function clatutor.first_call_at(), clatutor.is_enquiry(jsonb), clatutor.on_enquiry(), clatutor.crm_visible(clatutor.staff, text) from public, anon, authenticated;
revoke execute on function public.clatutor_inbound_lead(text, jsonb) from public;
grant execute on function public.clatutor_inbound_lead(text, jsonb) to anon, authenticated;
revoke execute on function public.clatutor_crm_follow_ups(), public.clatutor_crm_lead(text), public.clatutor_crm_pause(text, boolean),
  public.clatutor_crm_email_target(text), public.clatutor_crm_merge_leads(text, text), public.clatutor_crm_save_switches(text, boolean) from public, anon;
grant execute on function public.clatutor_crm_follow_ups(), public.clatutor_crm_lead(text), public.clatutor_crm_pause(text, boolean),
  public.clatutor_crm_email_target(text), public.clatutor_crm_merge_leads(text, text), public.clatutor_crm_save_switches(text, boolean) to authenticated;
