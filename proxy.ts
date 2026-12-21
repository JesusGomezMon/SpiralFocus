import { NextResponse, type NextFetchEvent, type NextMiddleware, type NextRequest } from "next/server";
import { auth } from "@/auth";

/**
 * Dominios:
 * - admin.spiralfocus.mx → CRM. «/» lleva a /admin; las páginas públicas regresan al sitio principal.
 * - spiralfocus.mx/admin → 404, como cualquier ruta que no existe, para no revelar el CRM ni el
 *   subdominio. Solo cuando ADMIN_HOST está definido (en local y previews /admin sigue abierto).
 * - El subdominio nunca se indexa: robots.txt propio y X-Robots-Tag en todas sus respuestas.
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

export async function proxy(req: NextRequest, event: NextFetchEvent) {
  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const { pathname, search } = req.nextUrl;
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminHost(host)) {
    if (pathname === "/robots.txt") {
      return new NextResponse("User-agent: *\nDisallow: /\n", { headers: { "Content-Type": "text/plain", ...NOINDEX } });
    }
    if (pathname === "/") return noindex(NextResponse.redirect(new URL("/admin", req.url)));
    if (!isAdminPath && !pathname.startsWith("/api/")) {
      return NextResponse.redirect(`https://${PUBLIC_HOST}${pathname}${search}`, 308);
    }
  } else if (isAdminPath && ADMIN_HOST) {
    // Fuera del subdominio el CRM no existe: misma página 404 que cualquier ruta inventada.
    return NextResponse.rewrite(new URL("/_no-existe", req.url));
  }

  if (isAdminPath) return noindex((await adminGuard(req, event)) ?? NextResponse.next());
  return NextResponse.next();
}

const NOINDEX = { "X-Robots-Tag": "noindex, nofollow, noarchive" };
function noindex(res: Response) {
  res.headers.set("X-Robots-Tag", NOINDEX["X-Robots-Tag"]);
  return res;
}

export const config = {
  // Páginas, no archivos estáticos ni API. Las rutas públicas solo pasan por la revisión de dominio, sin sesión.
  matcher: ["/robots.txt", "/((?!api/|_next/|.*\\.[a-z0-9]+$).*)"],
};
