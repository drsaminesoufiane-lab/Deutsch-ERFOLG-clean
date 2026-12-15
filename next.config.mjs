/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingIncludes: {
    '/api/admin/hearing/library': ['./node_modules/lamejs/lame.all.js'],
    '/api/admin/exam-drafts': ['./content-production/**/*.json'],
  },
};

export default nextConfig;
