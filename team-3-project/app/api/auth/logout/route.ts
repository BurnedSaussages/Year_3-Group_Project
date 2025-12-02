// app/api/auth/logout/route.ts
// Clears the user's authentication cookie and logs them out securely

import { NextResponse } from "next/server";

export async function POST() {
    const response = NextResponse.json({
        success: true,
        message: "Logged out",
    });

    // Clear the JWT cookie
    response.cookies.set("token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        expires: new Date(0), // Expire immediately
        path: "/",
    });

    return response;
}
