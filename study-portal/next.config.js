/** @type {import('next').NextConfig} */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
module.exports = {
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
