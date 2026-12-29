
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const REQUEST_TIMEOUT_MS = 30000;
function fetchWithTimeout(input, init = {}) {
  const url = typeof input === "string" ? input : input?.url || "";
  if (url.includes("/storage/v1/object")) return fetch(input, init);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  // honour a caller-supplied signal too
  if (init.signal) {
    if (init.signal.aborted) controller.abort();
    else init.signal.addEventListener("abort", () => controller.abort(), { once: true });
  }
  return fetch(input, { ...init, signal: controller.signal }).finally(() => clearTimeout(timer));
}

// Public client — safe for browser use (uses anon key with RLS)
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: { fetch: fetchWithTimeout },
});

const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

export const serversupabase = createClient(
  supabaseUrl,
  supabaseServiceKey || supabaseAnonKey,
);
