import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Hasta 2048 px de ancho basta para pantallas retina; más solo pesa.
    deviceSizes: [640, 828, 1080, 1200, 1600, 2048],
    qualities: [70, 80],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async redirects() {
    return [
      { source: "/sesiones", destination: "/#experiencia", permanent: true },
      { source: "/comercial", destination: "/", permanent: true },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.spiralfocus.mx" }],
        destination: "https://spiralfocus.mx/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
