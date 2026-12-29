import { supabase } from '@/utils/supabaseClient';

const AUTH_TIMEOUT_MS = 6000;

// Only this portal's own login. Other tools on the same address keep theirs in the same browser storage.
const TOKEN_KEY = `sb-${(process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/^https?:\/\//, '').split('.')[0]}-auth-token`;

function storedAccessToken() {
  try {
    if (typeof window === 'undefined') return null;
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k === TOKEN_KEY) {
        const v = JSON.parse(window.localStorage.getItem(k) || 'null');
        const tok = v?.access_token || v?.currentSession?.access_token;
        if (tok) return tok;
      }
    }
  } catch {}
  return null;
}

export function storedRefreshToken() {
  try {
    if (typeof window === 'undefined') return null;
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k === TOKEN_KEY) {
        const v = JSON.parse(window.localStorage.getItem(k) || 'null');
        const tok = v?.refresh_token || v?.currentSession?.refresh_token;
        if (tok) return tok;
      }
    }
  } catch {}
  return null;
}

// Seconds until the stored access token expires (null if unknown).
export function storedTokenSecondsLeft() {
  try {
    if (typeof window === 'undefined') return null;
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k === TOKEN_KEY) {
        const v = JSON.parse(window.localStorage.getItem(k) || 'null');
        const exp = v?.expires_at || v?.currentSession?.expires_at;
        if (exp) return Math.round(exp - Date.now() / 1000);
      }
    }
  } catch {}
  return null;
}

export async function getAuthHeaders() {
  let token = null;
  try {
    const res = await Promise.race([
      supabase.auth.getSession(),
      new Promise((resolve) => setTimeout(() => resolve(null), AUTH_TIMEOUT_MS)),
    ]);
    token = res?.data?.session?.access_token || null;
  } catch {}
  if (!token) token = storedAccessToken();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}
