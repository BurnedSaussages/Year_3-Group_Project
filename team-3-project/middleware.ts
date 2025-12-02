import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Utility to fetch role from API
async function getRoleFromApi(req: NextRequest) {
  try {
    const baseUrl = req.nextUrl.origin;
    const res = await fetch(`${baseUrl}/api/auth/userRole`, {
      headers: { cookie: req.headers.get("cookie") || "" },
      cache: "no-store",
    });

    if (!res.ok) return 'guest';
    const data = await res.json();
    return data.role || 'guest';
  } catch {
    return 'guest';
  }
}

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Get role and normalize to lowercase
  const role = (await getRoleFromApi(req)).toLowerCase();

  // Protect admin pages
  if (path.startsWith("/admin") && role !== "admin") {
    const url = req.nextUrl.clone();
    // Remove the "admin" prefix and redirect
    url.pathname = path.replace(/^\/admin/, "");
    if (url.pathname === "") url.pathname = "/"; // in case it's just "/admin"
    return NextResponse.redirect(url);
  }

  // Protect user-only pages
  const userOnlyPaths = ["/favourites", "/account"];
  if (userOnlyPaths.some((p) => path.startsWith(p)) && role === "guest") {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Redirect logged-in users away from login page
  if (path === "/login" && role !== "guest") {
    const url = req.nextUrl.clone();
    url.pathname = "/"; // or redirect to dashboard/admin as appropriate
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/favourites/:path*",
    "/account/:path*",
    "/login",
  ],
  runtime: "nodejs",
};
