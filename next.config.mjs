/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Lint setup comes in a later phase; do not block builds on it yet.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
