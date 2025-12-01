import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  // Get role from cookies - default to guest
  const role = req.cookies.get("role")?.value?.toLowerCase() || "guest";
  const path = req.nextUrl.pathname;

  // --- Protect Admin Pages ---
  if (path.startsWith("/admin")) {
    if (role !== "admin") {
      const url = req.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  // --- Protect User-Only Pages ---
  const userOnlyPaths = ["/favourites", "/account"];

  if (userOnlyPaths.some((p) => path.startsWith(p))) {
    if (role === "guest") {
      const url = req.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

// Tell Next.js which paths use middleware
export const config = {
  matcher: [
    "/admin/:path*",      // All admin pages
    "/favourites/:path*", // User-only
    "/account/:path*",    // User-only
  ],
};
