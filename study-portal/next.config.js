/** @type {import('next').NextConfig} */
// Preview builds have no database settings. These harmless placeholders let them build, so that a
// change can be checked on the real host before it goes live. Never used in Production.
const preview = process.env.VERCEL_ENV === "preview" && !process.env.NEXT_PUBLIC_SUPABASE_URL;
if (preview) Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: "https://preview.invalid", NEXT_PUBLIC_SUPABASE_ANON_KEY: "preview", NEXT_PUBLIC_BASE_PATH: "/study-portal" });
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
module.exports = {
  ...(preview ? { env: { NEXT_PUBLIC_SUPABASE_URL: "https://preview.invalid", NEXT_PUBLIC_SUPABASE_ANON_KEY: "preview", NEXT_PUBLIC_BASE_PATH: "/study-portal" } } : {}),
  reactStrictMode: true,
  // This folder is an app of its own inside the website's repository.
  turbopack: { root: __dirname },
  outputFileTracingRoot: __dirname,
  basePath: basePath || undefined, // "/study-portal" on the website, empty on the portal's own address
  images: { unoptimized: true },
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    }];
  },
};
