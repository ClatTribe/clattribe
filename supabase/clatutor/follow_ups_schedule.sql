-- Starts the run, every two minutes. The key is made here and never leaves Supabase except in the call itself.
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'clatutor_follow_up_key', 'Lets the CLATutor website send follow-ups');

select cron.schedule('clatutor-follow-ups', '*/2 * * * *', $$
  select net.http_post(
    url := 'https://clattribe.vercel.app/api/followups/run',
    headers := jsonb_build_object('x-follow-up-key', (select decrypted_secret from vault.decrypted_secrets where name = 'clatutor_follow_up_key')),
    timeout_milliseconds := 60000)
$$);

-- To pause everything:  select cron.unschedule('clatutor-follow-ups');
