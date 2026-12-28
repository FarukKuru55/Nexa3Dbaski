import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.shopier.com",
      },
      {
        // Shopier ürün görsellerinin CDN'i
        protocol: "https",
        hostname: "cdn.shopier.app",
      },
    ],
  },
  // Sayfalar 5 dakikada bir sunucuda yenilenir; lib/og.ts dosya kontrolü orada da çalışsın
  outputFileTracingIncludes: {
    "/*": ["./public/images/og/*.jpg"],
  },
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        {
          key: "X-Frame-Options",
          value: "DENY",
        },
        {
          key: "X-Content-Type-Options",
          value: "nosniff",
        },
        {
          key: "Referrer-Policy",
          value: "strict-origin-when-cross-origin",
        },
      ],
    },
  ],
};

export default nextConfig;