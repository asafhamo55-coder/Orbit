import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Workspace packages ship raw TypeScript; let Next transpile them.
  transpilePackages: [
    '@orbit/agents',
    '@orbit/domain',
    '@orbit/i18n',
    '@orbit/mock-data',
    '@orbit/services',
    '@orbit/tenant',
    '@orbit/tokens',
  ],
};

export default nextConfig;
