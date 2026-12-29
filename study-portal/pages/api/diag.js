// TEMPORARY, preview only: why do server-built pages fail on the host?
export default async function handler(req, res) {
  if (process.env.VERCEL_ENV === "production") return res.status(404).end();
  const out = { node: process.version, cwd: process.cwd() };
  const T = { heroui: () => import("@heroui/react"), axios: () => import("axios"), posthog: () => import("posthog-js"), posthogReact: () => import("posthog-js/react"), toast: () => import("react-hot-toast"), analytics: () => import("@vercel/analytics/react"), sb: () => import("@supabase/supabase-js"), nmn: () => import("@/components/NMNContext"), app: () => import("../_app"), doc: () => import("../_document") };
  for (const [k, f] of Object.entries(T)) try { await f(); out[k] = "ok"; } catch (e) { out[k] = String((e && e.stack) || e).slice(0, 900); }
  res.status(200).json(out);
}
