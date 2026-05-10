import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const authPages = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
];

const protectedPrefixes = [
  "/dashboard",
  "/trips",
  "/settings",
  "/wishlist",
  "/history",
  "/admin",
];

function isProtectedPath(pathname: string) {
  return protectedPrefixes.some((p) => pathname.startsWith(p));
}

function isAuthPage(pathname: string) {
  return authPages.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

export async function middleware(req: NextRequest) {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (!secret) {
    console.warn("Missing AUTH_SECRET / NEXTAUTH_SECRET");
  }

  const token = await getToken({
    req,
    secret,
    secureCookie: process.env.NODE_ENV === "production",
  });

  const { pathname } = req.nextUrl;

  if (isAuthPage(pathname) && token) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (isProtectedPath(pathname)) {
    if (!token) {
      const login = new URL("/login", req.url);
      login.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(login);
    }
    if (pathname.startsWith("/admin") && token.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
