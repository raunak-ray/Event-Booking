import jwt from "jsonwebtoken";
import { type NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE_NAME = "ticketry_session";
const PROTECTED_USER_PREFIXES = ["/my-bookings", "/bookings", "/profile"];

type SessionPayload = {
  sub: string;
  role: "user" | "admin";
};

function getSessionFromRequest(request: NextRequest): SessionPayload | null {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const secret = process.env.JWT_SECRET;

  if (!token || !secret) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, secret, { algorithms: ["HS256"] });
    if (typeof decoded !== "object" || decoded === null) {
      return null;
    }

    const { sub, role } = decoded as { sub?: unknown; role?: unknown };
    if (typeof sub !== "string" || (role !== "user" && role !== "admin")) {
      return null;
    }

    return { sub, role };
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = getSessionFromRequest(request);

  // Admin routes require an authenticated admin session
  if (pathname.startsWith("/admin")) {
    if (!session) {
      const authUrl = new URL("/auth", request.url);
      authUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(authUrl);
    }
    if (session.role !== "admin") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  // Protected user routes require any authenticated session
  const isProtectedUserRoute = PROTECTED_USER_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );
  if (isProtectedUserRoute && !session) {
    const authUrl = new URL("/auth", request.url);
    authUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(authUrl);
  }

  // Redirect already-signed-in users away from /auth based on role
  if (pathname === "/auth" && session) {
    const destination = session.role === "admin" ? "/admin" : "/";
    return NextResponse.redirect(new URL(destination, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
