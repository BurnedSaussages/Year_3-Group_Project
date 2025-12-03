// app/api/auth/me/route.ts (or any protected "whoami" endpoint)
// This endpoint returns the currently authenticated user's profile
// It verifies the JWT from the HTTP-only cookie and fetches fresh user data from DB

import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/app/lib/auth';   // JWT verification function (e.g., using jsonwebtoken)
import pool from '@/app/lib/db';
import {ReturnUserInfo} from "@/app/shared_types";               // MySQL connection pool

/**
 * GET /api/auth/me
 * Protected route — checks for valid JWT in httpOnly cookie
 * Returns the authenticated user's public profile data
 */
export async function GET(request: NextRequest) {
    // Step 1: Extract the JWT from the 'token' cookie (set during login)
    const token = request.cookies.get('token')?.value;

    // If no token is present → user is not logged in
    if (!token) {
        return NextResponse.json(
            { error: 'Not authenticated' },
            { status: 401 } // Unauthorized
        );
    }

    try {
        // Step 2: Verify and decode the JWT
        // This throws if token is invalid, expired, or signature is wrong
        const payload = verifyToken(token);

        // Extract user ID from token payload (assumes your JWT contains { userId, role, iat, exp })
        const userId = payload.userId;

        // Optional: Add extra payload validation (e.g., check 'role' if needed)
        // if (!userId) throw new Error('Invalid token payload');

        // Step 3: Get a database connection
        const conn = await pool.getConnection();

        try {
            // Step 4: Fetch latest user data from database
            // Always re-fetch from DB — never fully trust JWT data (except ID)
            // This ensures up-to-date info (e.g., if username/email/role was changed)
            const [user]: any = await conn.query(
                `SELECT user_id, username, email, role, profile_picture
                 FROM users 
                 WHERE user_id = ? 
                 LIMIT 1`,
                [userId]
            );

            // Count reviews
            const [reviewCount] = await conn.query(
                `SELECT COUNT(*) as count FROM reviews WHERE user_id = ?`,
                [userId]
            );

            // Count liked games (favourites)
            const [likeCount] = await conn.query(
                `SELECT COUNT(*) as count FROM favourites WHERE user_id = ?`,
                [userId]
            );

            // User no longer exists (e.g., account deleted after token issued)
            if (user === undefined) {
                return NextResponse.json(
                    { error: 'User not found' },
                    { status: 401 }
                );
            }

            return NextResponse.json<ReturnUserInfo>({
                success: true,
                user: {
                    id: userId,
                    email: user.email,
                    username: user.username,
                    profile_picture: user.profile_picture,
                }
            });

            // Step 5: Return safe user object (never include password or sensitive fields)
            return NextResponse.json({
                user: {
                    id: user.user_id,
                    username: user.username,
                    email: user.email,
                    role: user.role,
                },
            });

        } finally {
            // Always release DB connection — prevents leaks
            conn.release();
        }

    } catch (error: any) {
        // This catches:
        // - JsonWebTokenError (malformed)
        // - TokenExpiredError (expired)
        // - Any verification failure
        // - Database errors are handled in outer try/catch if needed

        // Optional: log specific error in dev/prod monitoring
        if (process.env.NODE_ENV === 'development') {
            console.error('Auth check failed:', error.message);
        }

        // Always return generic message — don't reveal why token failed
        return NextResponse.json(
            { error: 'Invalid or expired token' },
            { status: 401 }
        );
    }
}