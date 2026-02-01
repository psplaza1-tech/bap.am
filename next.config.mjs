/** @type {import('next').NextConfig} */
const nextConfig = {
  // Оптимизация производительности
  swcMinify: true,
  compress: true,
  
  // Изображения
  images: {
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
    unoptimized: process.env.NODE_ENV === 'development',
    minimumCacheTTL: 60 * 60 * 24 * 365,
    formats: ['image/avif', 'image/webp'],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Кэширование
  cacheLife: {
    default: {
      revalidate: 3600, // 1 час
      staleWhileRevalidate: 86400, // 24 часа
    },
    max: {
      revalidate: 31536000, // 1 год
      staleWhileRevalidate: 31536000,
    },
    gallery: {
      revalidate: 1800, // 30 минут
      staleWhileRevalidate: 86400,
    },
    news: {
      revalidate: 900, // 15 минут
      staleWhileRevalidate: 3600,
    },
    events: {
      revalidate: 1800, // 30 минут
      staleWhileRevalidate: 3600,
    },
  },

  // Server actions
  experimental: {
    serverActions: {
      bodySizeLimit: '200mb',
      allowedOrigins: ['localhost:3000', process.env.NEXT_PUBLIC_URL || 'localhost:3000'],
    },
    optimizePackageImports: [
      '@hookform/resolvers',
      'lucide-react',
      'framer-motion',
    ],
  },

  // Performance
  onDemandEntries: {
    maxInactiveAge: 60 * 60 * 1000,
    pagesBufferLength: 5,
  },

  // Headers для безопасности и производительности
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'geolocation=(), microphone=(), camera=()',
          },
        ],
      },
      {
        source: '/uploads/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },

  // Перенаправления
  async redirects() {
    return [
      {
        source: '/admin',
        destination: '/admin/login',
        permanent: false,
      },
    ]
  },
};

export default nextConfig;
