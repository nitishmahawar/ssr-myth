import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@ssr-myth/ui', '@ssr-myth/api-client'],
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '4000',
        pathname: '/assets/**',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '4000',
        pathname: '/assets/**',
      },
    ],
  },
};

export default nextConfig;
