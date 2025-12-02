// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Utility to fetch user data from the API
async function getUserFromApi(req: NextRequest) {
  try {
    // Build absolute URL for the API route
    const baseUrl = req.nextUrl.origin; // origin includes protocol + host
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { cookie: req.headers.get("cookie") || "" },
      cache: "no-store", // always get fresh data
    });

    if (!res.ok) return { role: "guest" };
    const data = await res.json();

    return {
      role: data.user?.role || "guest",
    };
  } catch (err) {
    return { role: "guest" };
  }
}

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Get the role by calling the API
  const { role } = await getUserFromApi(req);

  // --- Protect admin pages ---
  if (path.startsWith("/admin") && role !== "admin") {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  // --- Protect user-only pages ---
  const userOnlyPaths = ["/favourites", "/account"];
  if (userOnlyPaths.some((p) => path.startsWith(p)) && role === "guest") {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/favourites/:path*",
    "/account/:path*",
  ],
  runtime: "nodejs", 
};
