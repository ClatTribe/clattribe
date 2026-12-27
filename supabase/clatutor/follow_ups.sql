-- CLATutor's automatic follow-ups by email and WhatsApp. Run after leads.sql.
-- The website sends them (src/followups). Every five minutes this database calls the website with a key kept in
-- Supabase Vault, and the website hands the same key back to read and record follow-ups. No key, no access.

-- One row per lead: when each series began, whether they opted out, and the token in their unsubscribe link.
create table clatutor.follow_up_prefs (
  lead_id text primary key references clatutor.leads (id) on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  email_start bigint,
  whatsapp_start bigint,
  email_off_at bigint,
  whatsapp_off_at bigint,
  replied_at bigint
);

-- One row per message. The unique key means that no step can go out twice.
create table clatutor.follow_ups (
  id bigint generated always as identity primary key,
  lead_id text not null references clatutor.leads (id) on delete cascade,
  channel text not null check (channel in ('Email', 'WhatsApp', 'Alert')),
  step integer not null,
  subject text not null default '',
  status text not null default 'sending' check (status in ('sending', 'sent', 'failed', 'skipped')),
  error text not null default '',
  sent_at bigint not null,
  unique (lead_id, channel, step)
);
create index follow_ups_sent_idx on clatutor.follow_ups (channel, sent_at);

alter table clatutor.follow_up_prefs enable row level security;
alter table clatutor.follow_ups enable row level security;

create function clatutor.now_ms() returns bigint language sql volatile set search_path = ''
as $$ select (extract(epoch from clock_timestamp()) * 1000)::bigint $$;

create function clatutor.check_follow_up_key(key text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if key is null or not exists (select 1 from vault.decrypted_secrets where name = 'clatutor_follow_up_key' and decrypted_secret = key)
  then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;

-- Everyone who may still get a message on this channel, with what they have had so far.
create function public.clatutor_follow_up_candidates(key text, channel text) returns jsonb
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

-- Enquiries that the team has not been told about yet: new leads, and people who fill in a form again.
-- The step of an alert is the number of enquiries that person had made by then.
create function public.clatutor_new_leads(key text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
begin
  perform clatutor.check_follow_up_key(key);
  return coalesce((select jsonb_agg(row_to_json(n)) from (
    select l.id, l.name, l.phone, l.email, l.class, l.centre, l.source, l.exam, e.enquiries, e.latest as asked_at,
      (select coalesce(jsonb_agg(c order by i), '[]'::jsonb) from jsonb_array_elements(l.conversations) with ordinality t(c, i)
        where (c->>'timestamp')::bigint >= e.latest) as conversations
    from clatutor.leads l cross join lateral (
      select count(*)::integer as enquiries, max((c->>'timestamp')::bigint) as latest
      from jsonb_array_elements(l.conversations) c
      where c->>'type' = 'system' and c->>'channel' = 'Web' and c->>'content' not like '%chat, continued%') e
    where e.latest > clatutor.now_ms() - 172800000
      and not exists (select 1 from clatutor.follow_ups f where f.lead_id = l.id and f.channel = 'Alert' and f.step >= e.enquiries)
    order by e.latest limit 20) n), '[]'::jsonb);
end $$;

-- Takes one step for sending. False if it was taken already, or if the lead has since enrolled, closed or opted out.
create function public.clatutor_follow_up_claim(key text, lead text, channel text, step integer, subject text) returns boolean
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
      and case when $3 = 'Email' then p.email_off_at is null else p.whatsapp_off_at is null and p.replied_at is null end)
  on conflict do nothing
  returning id into taken;
  return taken is not null;
end $$;

create function public.clatutor_follow_up_result(key text, lead text, channel text, step integer, status text, error text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform clatutor.check_follow_up_key(key);
  update clatutor.follow_ups f set status = $5, error = left(coalesce($6, ''), 300)
    where f.lead_id = $2 and f.channel = $3 and f.step = $4;
end $$;

-- Saves a student's WhatsApp reply on their enquiry and stops the WhatsApp series.
-- Returns 'new' for a first reply, 'again' for a later one, 'seen' if it was saved before, 'unknown' if we have no such lead.
create function public.clatutor_follow_up_reply(key text, phone text, message_id text, body text, at bigint, opt_out boolean) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  target clatutor.leads;
  previous bigint;
begin
  perform clatutor.check_follow_up_key(key);
  select * into target from clatutor.leads l
    where right(regexp_replace(l.phone, '\D', '', 'g'), 10) = right(regexp_replace($2, '\D', '', 'g'), 10)
    order by l.created_at desc limit 1 for update;
  if target.id is null then return 'unknown'; end if;
  if exists (select 1 from jsonb_array_elements(target.conversations) c where c->>'wa_id' = $3) then return 'seen'; end if;

  select p.replied_at into previous from clatutor.follow_up_prefs p where p.lead_id = target.id;
  insert into clatutor.follow_up_prefs as p (lead_id, replied_at, whatsapp_off_at)
    values (target.id, $5, case when $6 then $5 end)
    on conflict (lead_id) do update set
      replied_at = coalesce(p.replied_at, excluded.replied_at),
      whatsapp_off_at = coalesce(p.whatsapp_off_at, excluded.whatsapp_off_at);
  update clatutor.leads l set
    conversations = l.conversations || jsonb_build_array(jsonb_build_object(
      'type', 'incoming', 'channel', 'WhatsApp', 'timestamp', $5, 'content', left($4, 2000), 'wa_id', $3)),
    follow_up_at = case when $6 then l.follow_up_at else clatutor.now_ms() end,
    follow_up_note = case when $6 then 'Asked for no more WhatsApp messages' else 'Replied on WhatsApp: call them' end
  where l.id = target.id;
  return case when previous is null then 'new' else 'again' end;
end $$;

-- The link in every email. The token is the only thing it needs, and it can only switch emails off.
create function public.clatutor_unsubscribe(link_token uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  update clatutor.follow_up_prefs p set email_off_at = coalesce(p.email_off_at, clatutor.now_ms()) where p.token = link_token;
  return found;
end $$;

revoke execute on function clatutor.check_follow_up_key(text), clatutor.now_ms(),
  public.clatutor_follow_up_candidates(text, text),
  public.clatutor_new_leads(text),
  public.clatutor_follow_up_claim(text, text, text, integer, text),
  public.clatutor_follow_up_result(text, text, text, integer, text, text),
  public.clatutor_follow_up_reply(text, text, text, text, bigint, boolean),
  public.clatutor_unsubscribe(uuid) from public;
grant execute on function
  public.clatutor_new_leads(text),
  public.clatutor_follow_up_candidates(text, text),
  public.clatutor_follow_up_claim(text, text, text, integer, text),
  public.clatutor_follow_up_result(text, text, text, integer, text, text),
  public.clatutor_follow_up_reply(text, text, text, text, bigint, boolean),
  public.clatutor_unsubscribe(uuid) to anon, authenticated;
