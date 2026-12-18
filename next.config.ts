import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Không để lỗi lint/type chặn build trên Render nếu chưa cài eslint.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
