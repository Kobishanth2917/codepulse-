/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Static export for Azure Static Web Apps: `npm run build` writes plain
  // HTML/CSS/JS into /out. Every page becomes a folder with an index.html,
  // e.g. /out/learn/cpp/variables/index.html.
  output: 'export',
  trailingSlash: true,
};

export default nextConfig;
