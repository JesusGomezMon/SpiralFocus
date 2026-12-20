// Comprobación optimista: redirige a /admin/login si no hay sesión válida.
// La verificación real se repite en cada página y acción del servidor (requireAdmin).
export { auth as proxy } from "@/auth";

export const config = {
  matcher: ["/admin/:path*"],
};
