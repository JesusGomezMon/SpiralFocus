import { NextResponse, type NextFetchEvent, type NextMiddleware, type NextRequest } from "next/server";
import { auth } from "@/auth";

/**
 * Dominios:
 * - admin.spiralfocus.mx → CRM. «/» lleva a /admin; las páginas públicas regresan al sitio principal.
 * - spiralfocus.mx/admin → se manda al subdominio, solo cuando ADMIN_HOST está definido
 *   (así nunca se pierde el acceso mientras el subdominio no responde).
 *
 * Comprobación optimista de sesión en /admin: redirige a /admin/login si no hay sesión válida.
 * La verificación real se repite en cada página y acción del servidor (requireUser / requireAdmin).
 */
const ADMIN_HOST = process.env.ADMIN_HOST?.trim().toLowerCase() || null;
const PUBLIC_HOST = (process.env.PUBLIC_HOST ?? "spiralfocus.mx").trim().toLowerCase();

// `auth(fn)` devuelve un middleware; el tipo se fija a mano porque TypeScript elige la sobrecarga de rutas API.
const adminGuard = auth(() => undefined) as unknown as NextMiddleware;

function isAdminHost(host: string) {
  return host === ADMIN_HOST || host.startsWith("admin.");
}

export function proxy(req: NextRequest, event: NextFetchEvent) {
  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const { pathname, search } = req.nextUrl;
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminHost(host)) {
    if (pathname === "/") return NextResponse.redirect(new URL("/admin", req.url));
    if (!isAdminPath && !pathname.startsWith("/api/")) {
      return NextResponse.redirect(`https://${PUBLIC_HOST}${pathname}${search}`, 308);
    }
  } else if (isAdminPath && ADMIN_HOST && (host === PUBLIC_HOST || host === `www.${PUBLIC_HOST}`)) {
    return NextResponse.redirect(`https://${ADMIN_HOST}${pathname}${search}`, 308);
  }

  if (isAdminPath) return adminGuard(req, event);
  return NextResponse.next();
}

export const config = {
  // Páginas, no archivos estáticos ni API. Las rutas públicas solo pasan por la revisión de dominio, sin sesión.
  matcher: ["/((?!api/|_next/|.*\\.[a-z0-9]+$).*)"],
};
