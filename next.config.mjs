/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Standalone output for AWS Amplify (its Next.js adapter needs it):
  // `npm run build` creates .next/standalone, a small Node server with only
  // the files the site needs. Run it locally with the steps in README.md.
  output: 'standalone',
  trailingSlash: true,
};

export default nextConfig;
