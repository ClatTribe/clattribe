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
    return Object.entries(moved).map(([source, destination]) => ({
      source,
      destination,
      permanent: false,
    }));
  },

  // Add empty turbopack config to silence the warning
  turbopack: {},
};

export default nextConfig;
