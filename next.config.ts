import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'fjswchcothephgtzqbgq.supabase.co',
        pathname: '/**',
      },
    ],
  },
  
  // Old CLAT Tribe marketing pages now lead to their CLATutor equivalents.
  // Temporary redirects, so browsers do not cache them while the site is a sample.
  async redirects() {
    const moved: Record<string, string> = {
      '/home': '/',
      '/landing': '/',
      '/why-us': '/about',
      '/our-team': '/about',
      '/our-courses': '/courses',
      '/delhi': '/centres',
      '/contact': '/counselling',
      '/connect-with-mentors': '/counselling',
      '/kickstart': '/counselling',
      '/kickstart-thankyou': '/counselling',
      '/the-ultimate-gk-workshop-2025': '/courses',
    };
    return [
      ...Object.entries(moved).map(([source, destination]) => ({ source, destination, permanent: false })),
      // The first sample portal now leads to the real one. Its files (with a dot in the name) still load.
      { source: '/portal', destination: '/study-portal', permanent: false },
      { source: '/portal/:path([^.]+)', destination: '/study-portal', permanent: false },
    ];
  },

  // The student portal (study-portal/) is its own Vercel project, built with
  // basePath /study-portal. Visitors stay on this site's address.
  async rewrites() {
    const portal = 'https://clatutor-portal.vercel.app';
    return [
      // January posting calendar for CLATutor to review: a plain page in public/.
      { source: '/content-calendar', destination: '/content-calendar/index.html' },
      { source: '/study-portal', destination: `${portal}/study-portal` },
      { source: '/study-portal/:path*', destination: `${portal}/study-portal/:path*` },
    ];
  },

  // Add empty turbopack config to silence the warning
  turbopack: {},
};

export default nextConfig;
