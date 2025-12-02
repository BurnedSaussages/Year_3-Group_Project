import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL("/login", request.url);

  const response = NextResponse.redirect(url);

  // Clear the token cookie
  response.cookies.set("token", "", {
    expires: new Date(0),
    path: "/",
  });

  return response;
}
