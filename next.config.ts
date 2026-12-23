import type { NextConfig } from "next";

/**
 * Política de contenido: el sitio no carga nada de terceros (fuentes, imágenes y scripts son propios).
 * 'unsafe-inline' en scripts lo exige Next.js en páginas estáticas; usar nonce obligaría a generar
 * cada página en el servidor y el sitio sería más lento. Todo lo demás queda cerrado.
 */
const CSP = [
  "default-src 'self'",
  // En desarrollo, la recarga en caliente de React necesita eval; en producción no se permite.
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  // El inicio de sesión envía el formulario y redirige a Google.
  "form-action 'self' https://accounts.google.com",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  // Hay dos layouts raíz (español e inglés): el 404 de rutas inexistentes vive en app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Hasta 2560 px para que las fotos se vean nítidas en pantallas retina grandes y en la vista ampliada.
    deviceSizes: [640, 828, 1080, 1200, 1600, 2048, 2560],
    // 85 en cuadrículas y 90 en portada y vista ampliada: con menos se notan artefactos en un portafolio.
    qualities: [85, 90],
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
          { key: "Content-Security-Policy", value: CSP },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
          { key: "X-DNS-Prefetch-Control", value: "off" },
        ],
      },
    ];
  },
};

export default nextConfig;
