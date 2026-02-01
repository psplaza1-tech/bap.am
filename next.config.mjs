/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Разрешаем все HTTPS домены
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '3000',
      },
    ],
    // Разрешаем неоптимизированные изображения (для локальных)
    unoptimized: process.env.NODE_ENV === 'development',
    // Кэширование
    minimumCacheTTL: 60 * 60 * 24 * 365, // 1 год для локальных файлов
    formats: ['image/avif', 'image/webp'],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '200mb',
    },
  },
  onDemandEntries: {
    maxInactiveAge: 60 * 60 * 1000,
    pagesBufferLength: 5,
  },
};

export default nextConfig;
