import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
    const token = await getToken({ req: request });
    const isAuth = !!token;
    const isAuthPage =
        request.nextUrl.pathname.startsWith("/login") ||
        request.nextUrl.pathname.startsWith("/signup");
    const isDashboard =
        request.nextUrl.pathname.startsWith("/dashboard") ||
        request.nextUrl.pathname.startsWith("/market") ||
        request.nextUrl.pathname.startsWith("/portfolio") ||
        request.nextUrl.pathname.startsWith("/watchlist") ||
        request.nextUrl.pathname.startsWith("/predictions") ||
        request.nextUrl.pathname.startsWith("/learn") ||
        request.nextUrl.pathname.startsWith("/news") ||
        request.nextUrl.pathname.startsWith("/admin") ||
        request.nextUrl.pathname.startsWith("/settings") ||
        request.nextUrl.pathname.startsWith("/stock");
    const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");

    if (isDashboard && !isAuth) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    if (isAdminRoute && token?.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    if (isAuthPage && isAuth) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/market/:path*",
        "/portfolio/:path*",
        "/watchlist/:path*",
        "/predictions/:path*",
        "/learn/:path*",
        "/news/:path*",
        "/admin/:path*",
        "/settings/:path*",
        "/stock/:path*",
        "/login",
        "/signup",
    ],
};
