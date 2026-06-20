import { NextRequest, NextResponse } from "next/server";
import { decryptSession } from "./lib/session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get("session")?.value;

  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isLoginRoute = pathname === "/login";

  if (isDashboardRoute) {
    if (!sessionToken) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    const session = await decryptSession(sessionToken);
    if (!session) {
      // Si la sesión no es válida, limpiamos la cookie y mandamos a login
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete("session");
      return response;
    }
  }

  if (isLoginRoute && sessionToken) {
    const session = await decryptSession(sessionToken);
    if (session) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Aplica el proxy a todas las rutas excepto a:
     * - Rutas de API (/api)
     * - Recursos estáticos de Next.js (_next/static, _next/image)
     * - Archivos comunes en la raíz (favicon.ico, robots.txt, etc.)
     * - Archivos multimedia en el directorio public si existiesen
     */
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
