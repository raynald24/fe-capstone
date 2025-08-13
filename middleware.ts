import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtDecode } from "jwt-decode";

interface UserPayload {
  role: "ADMIN" | "USER";
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  const { pathname } = request.nextUrl;

  const isAuthPage =
    pathname.startsWith("/login") || pathname.startsWith("/auth/verify-login");

  if (!token) {
    if (!isAuthPage) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  let userRole: "ADMIN" | "USER" | null = null;
  try {
    const decoded: UserPayload = jwtDecode(token);
    userRole = decoded.role;
  } catch (e) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("auth_token");
    return response;
  }

  // Jika di halaman autentikasi dan sudah login, redirect ke /dashboard
  if (isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|/auth/:path*|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
