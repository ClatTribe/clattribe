-- Email reminders for the law entrance dates in the command centre. Run after crm_features.sql.
-- The dates themselves are in the website (src/app/air1/data.ts). This keeps who asked for which, and what was sent.
create table clatutor.date_reminders (
  lead_id text not null references clatutor.leads (id) on delete cascade,
  form_id text not null check (form_id ~ '^[a-z0-9-]{1,30}$'),
  email text not null check (email <> '' and length(email) <= 120),
  -- The dates as the student saw them, so that we can write if they change.
  seen text not null default '' check (length(seen) <= 120),
  created_at bigint not null,
  primary key (lead_id, form_id)
);

-- One row per date in an email. The key means that nothing can go out twice.
create table clatutor.date_reminders_sent (
  lead_id text not null,
  form_id text not null,
  kind text not null,
  target text not null,
  status text not null default 'sending' check (status in ('sending', 'sent', 'failed')),
  error text not null default '',
  sent_at bigint not null,
  primary key (lead_id, form_id, kind, target),
  foreign key (lead_id, form_id) references clatutor.date_reminders (lead_id, form_id) on delete cascade
);

alter table clatutor.date_reminders enable row level security;
alter table clatutor.date_reminders_sent enable row level security;
revoke all on clatutor.date_reminders, clatutor.date_reminders_sent from public, anon, authenticated;

-- Saves the enquiry like any other form, then the dates. items: [{"form": "bits", "seen": "..."}]
create function public.clatutor_save_date_reminders(lead jsonb, address text, items jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  found_id text;
  clean text := lower(btrim(coalesce(address, '')));
begin
  if clean !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'invalid email' using errcode = '22023'; end if;
  if jsonb_typeof(items) is distinct from 'array' or jsonb_array_length(items) not between 1 and 20 then
    raise exception 'invalid dates' using errcode = '22023';
  end if;
  perform public.clatutor_capture_lead(lead);
  select l.id into found_id from clatutor.leads l
    where right(regexp_replace(l.phone, '\D', '', 'g'), 10) = right(regexp_replace(lead->>'phone', '\D', '', 'g'), 10)
    order by l.created_at desc limit 1;
  insert into clatutor.follow_up_prefs (lead_id) values (found_id) on conflict do nothing;
  insert into clatutor.date_reminders as r (lead_id, form_id, email, seen, created_at)
    select distinct on (i->>'form') found_id, i->>'form', clean, coalesce(i->>'seen', ''), clatutor.now_ms() from jsonb_array_elements(items) i
  on conflict (lead_id, form_id) do update set email = excluded.email, seen = excluded.seen;
end $$;

-- Everyone waiting for a date, with what they have had. These were asked for, so enrolled students still get them.
create function public.clatutor_date_reminders(key text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
begin
  perform clatutor.check_follow_up_key(key);
  return coalesce((select jsonb_agg(row_to_json(x)) from (
    select l.id as lead, l.name, p.token, r.email,
      jsonb_agg(jsonb_build_object('form', r.form_id, 'seen', r.seen, 'since', r.created_at,
        'sent', (select coalesce(jsonb_agg(s.kind || ' ' || s.target), '[]'::jsonb) from clatutor.date_reminders_sent s
          where s.lead_id = r.lead_id and s.form_id = r.form_id))) as items
    from clatutor.date_reminders r
      join clatutor.leads l on l.id = r.lead_id
      join clatutor.follow_up_prefs p on p.lead_id = l.id
    where l.stage not in ('Closed', 'Dead') and p.paused_at is null and (select c.follow_ups_on from clatutor.crm_settings c)
    group by l.id, l.name, p.token, r.email) x), '[]'::jsonb);
end $$;

-- Takes one date for sending. False if it was taken already.
create function public.clatutor_date_reminder_claim(key text, lead text, form text, kind text, target text) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  taken text;
begin
  perform clatutor.check_follow_up_key(key);
  insert into clatutor.date_reminders_sent (lead_id, form_id, kind, target, sent_at)
    select r.lead_id, r.form_id, $4, $5, clatutor.now_ms() from clatutor.date_reminders r where r.lead_id = $2 and r.form_id = $3
  on conflict do nothing
  returning lead_id into taken;
  return taken is not null;
end $$;

create function public.clatutor_date_reminder_result(key text, lead text, form text, kind text, target text, status text, error text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform clatutor.check_follow_up_key(key);
  update clatutor.date_reminders_sent s set status = $6, error = left(coalesce($7, ''), 300)
    where s.lead_id = $2 and s.form_id = $3 and s.kind = $4 and s.target = $5;
end $$;

-- Replaces the one in follow_ups.sql: the link in any email now stops date reminders to that person too.
create or replace function public.clatutor_unsubscribe(link_token uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  who text;
begin
  update clatutor.follow_up_prefs p set email_off_at = coalesce(p.email_off_at, clatutor.now_ms()) where p.token = link_token
    returning p.lead_id into who;
  if who is null then return false; end if;
  delete from clatutor.date_reminders r where r.lead_id = who
    or r.email in (select o.email from clatutor.date_reminders o where o.lead_id = who)
    or r.email = (select lower(l.email) from clatutor.leads l where l.id = who);
  return true;
end $$;

revoke execute on function public.clatutor_save_date_reminders(jsonb, text, jsonb), public.clatutor_date_reminders(text),
  public.clatutor_date_reminder_claim(text, text, text, text, text),
  public.clatutor_date_reminder_result(text, text, text, text, text, text, text) from public;
grant execute on function public.clatutor_save_date_reminders(jsonb, text, jsonb), public.clatutor_date_reminders(text),
  public.clatutor_date_reminder_claim(text, text, text, text, text),
  public.clatutor_date_reminder_result(text, text, text, text, text, text, text) to anon, authenticated;
