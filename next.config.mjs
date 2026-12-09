import { execSync } from 'node:child_process';

// The commit this build was made from, shown in every page as <meta name="cp-build">,
// so you can check which commit the live site is running. Amplify sets AWS_COMMIT_ID.
function buildCommit() {
  const aws = process.env.AWS_COMMIT_ID;
  if (aws && /^[0-9a-f]{7,40}$/i.test(aws)) return aws.slice(0, 7);
  try { return execSync('git rev-parse --short HEAD').toString().trim(); } catch { return 'unknown'; }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Standalone output for AWS Amplify (its Next.js adapter needs it):
  // `npm run build` creates .next/standalone, a small Node server with only
  // the files the site needs. Run it locally with the steps in README.md.
  output: 'standalone',
  trailingSlash: true,
  env: { NEXT_PUBLIC_BUILD_COMMIT: buildCommit() },
};

export default nextConfig;
