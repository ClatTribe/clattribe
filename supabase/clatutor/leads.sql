-- CLATutor's website enquiries, kept in IPM Careers' Supabase project (register.ipmcareer.com) on edu's choice,
-- 27 December 2026. They have their own schema, apart from IPM Careers' tables, so they can be moved out whole.
-- The columns match the CLATutor CRM's leads table.
create schema clatutor;
create table clatutor.leads (
  id text primary key,
  name text not null default '',
  phone text not null default '',
  email text not null default '',
  exam text not null default '',
  exam_year text not null default '',
  class text not null default '',
  city text not null default '',
  state text not null default '',
  centre text not null default '',
  source text not null default '',
  parent text not null default '',
  stage text not null default 'New Lead',
  score integer not null default 0,
  score_label text not null default '',
  score_reason text not null default '',
  notes text not null default '',
  assigned_to text not null default '',
  created_at bigint not null default 0,
  follow_up_at bigint not null default 0,
  follow_up_note text not null default '',
  fee_amount numeric not null default 0,
  payment_link text not null default '',
  payment_pending_at bigint not null default 0,
  enrolled_at bigint not null default 0,
  conversations jsonb not null default '[]'::jsonb,
  sent_messages jsonb not null default '[]'::jsonb,
  call_transcripts jsonb not null default '[]'::jsonb,
  remarks jsonb not null default '[]'::jsonb,
  zombie_resurrected boolean not null default false,
  zombie_attempts integer not null default 0,
  last_zombie_at bigint not null default 0,
  user_id text not null default ''
);

-- No policies and no grants: the public keys cannot read or change this table.
alter table clatutor.leads enable row level security;

-- The website's only way in: it can add an enquiry and cannot read any.
-- A second enquiry from the same number is added to the first one, so nobody is called twice.
create function public.clatutor_capture_lead(lead jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  digits text := regexp_replace(coalesce(lead->>'phone', ''), '\D', '', 'g');
  entries jsonb := case when jsonb_typeof(lead->'conversations') = 'array' then lead->'conversations' else '[]'::jsonb end;
  found_id text;
begin
  if length(digits) not between 10 and 15 then raise exception 'invalid phone' using errcode = '22023'; end if;
  if length(lead::text) > 60000 or jsonb_array_length(entries) > 30 then raise exception 'too long' using errcode = '22023'; end if;

  perform pg_advisory_xact_lock(hashtext(digits));
  select id into found_id from clatutor.leads
    where right(regexp_replace(phone, '\D', '', 'g'), 10) = right(digits, 10)
    order by created_at desc limit 1;

  if found_id is null then
    insert into clatutor.leads (id, name, phone, email, class, centre, source, exam, stage, created_at, conversations)
    values (
      gen_random_uuid()::text, left(coalesce(lead->>'name', ''), 80), digits, left(coalesce(lead->>'email', ''), 120),
      left(coalesce(lead->>'class', ''), 40), left(coalesce(lead->>'centre', ''), 40), left(coalesce(nullif(lead->>'source', ''), 'Website'), 40),
      left(coalesce(nullif(lead->>'exam', ''), 'CLAT UG'), 40), 'New Lead',
      (extract(epoch from now()) * 1000)::bigint, entries
    );
  else
    -- Details the team already has are never overwritten.
    update clatutor.leads set
      name = coalesce(nullif(name, ''), left(coalesce(lead->>'name', ''), 80)),
      email = coalesce(nullif(email, ''), left(coalesce(lead->>'email', ''), 120)),
      class = coalesce(nullif(class, ''), left(coalesce(lead->>'class', ''), 40)),
      centre = coalesce(nullif(centre, ''), left(coalesce(lead->>'centre', ''), 40)),
      conversations = case when jsonb_array_length(conversations) < 300 then conversations || entries else conversations end
    where id = found_id;
  end if;
end $$;

revoke execute on function public.clatutor_capture_lead(jsonb) from public;
grant execute on function public.clatutor_capture_lead(jsonb) to anon, authenticated;
create index leads_phone_idx on clatutor.leads ((right(regexp_replace(phone, '\D', '', 'g'), 10)));
