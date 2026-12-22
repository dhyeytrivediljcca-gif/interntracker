import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth/auth.config";

const { auth } = NextAuth(authConfig);

const AUTH_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

export default auth((req) => {
  const { nextUrl } = req;
  const pathname = nextUrl.pathname;
  const session = req.auth;
  const isLoggedIn = Boolean(session?.user);
  const role = session?.user?.role;
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

  if (pathname === "/portal") {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", nextUrl));
    }
    return NextResponse.redirect(
      new URL(isAdmin ? "/admin/dashboard" : "/student/dashboard", nextUrl)
    );
  }

  if (pathname.startsWith("/student")) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", nextUrl);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (isAdmin) {
      return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
    }
  }

  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", nextUrl);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (!isAdmin) {
      return NextResponse.redirect(new URL("/student/dashboard", nextUrl));
    }
  }

  if (AUTH_ROUTES.some((route) => pathname.startsWith(route)) && isLoggedIn) {
    return NextResponse.redirect(
      new URL(isAdmin ? "/admin/dashboard" : "/student/dashboard", nextUrl)
    );
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/portal",
    "/student/:path*",
    "/admin/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
  ],
};
