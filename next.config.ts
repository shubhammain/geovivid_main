import type { NextConfig } from 'next';

type NextConfigWithDevIndicators = NextConfig & { devIndicators?: boolean };

const nextConfig: NextConfigWithDevIndicators = {
  devIndicators: false, // ⬅️ hides the Dev Tools UI

  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'placehold.co', pathname: '/**' },
      { protocol: 'https', hostname: 'picsum.photos', pathname: '/**' },
    ],
  },
};

export default nextConfig;
