/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: import.meta.dirname,
  turbopack: { root: import.meta.dirname },
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  logging: { serverFunctions: false },
  // Photos already have a bounded size and their route checks publication on every read.
  // Do not allow the shared image optimizer to cache a second URL for these bytes.
  images: { localPatterns: [] },
};

export default nextConfig;
