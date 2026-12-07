/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingIncludes: {
    '/api/admin/hearing/library': ['./node_modules/lamejs/lame.all.js'],
  },
};

export default nextConfig;
