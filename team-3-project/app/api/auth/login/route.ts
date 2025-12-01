// app/api/auth/login/route.ts
// Next.js App Router API endpoint for user authentication (login)
// Validates credentials, verifies password hash, and issues a secure HTTP-only JWT cookie

import { NextRequest, NextResponse } from 'next/server';     // Next.js server request/response utilities
import pool from '@/app/lib/db';                             // MySQL connection pool (mysql2/promise)
import { verifyPassword, generateToken } from '@/app/lib/auth';
import { ReturnUserInfo } from "@/app/shared_types";

/**
 * POST /api/auth/login
 * Expects JSON body: { "email": "user@example.com", "password": "secret123" }
 * On success: Sets a secure HTTP-only cookie with JWT and returns user data
 */
export async function POST(request: NextRequest) {
    try {
        // Parse request body
        const { email, password } =  await request.json();

        // Basic input validation — ensure both fields are provided
        if (!email || !password) {
            return NextResponse.json(
                { error: 'Email and password are required' },
                { status: 400 } // Bad Request
            );
        }

        // Acquire a connection from the database pool
        const conn = await pool.getConnection();

        try {
            // Query user by email — fetch necessary fields including hashed password
            // Using parameterized query to prevent SQL injection
            const [user]: any = await conn.query(
                'SELECT user_id, username, email, password, role FROM users WHERE email = ? LIMIT 1',
                [email]
            );

            // Safely check if user exists (avoid timing attacks by not early-returning too distinctly)
            if (user === undefined) {
                // Always return generic message — prevents username/email enumeration
                return NextResponse.json(
                    { error: 'Invalid credentials' },
                    { status: 401 } // Unauthorized
                );
            }

            // Verify the provided password against the stored hash (e.g., bcrypt, argon2)
            const isValid = await verifyPassword(password, user.password);

            // If password doesn't match, deny access with same generic message
            if (!isValid) {
                return NextResponse.json(
                    { error: 'Invalid credentials' },
                    { status: 401 }
                );
            }

            // Generate a secure JWT containing user ID and role
            // This token will be used for authentication in subsequent requests
            const token = generateToken(user.user_id, user.role);

            // Create successful response with user data (excluding password!)
            const response = NextResponse.json<ReturnUserInfo>({
                success: true,
                user: {
                    id: user.user_id,
                    username: user.username,
                    email: user.email,
                    role: user.role,
                },
            });

            // Set JWT in an HTTP-only, secure cookie
            // This is the most secure way to store tokens client-side
            response.cookies.set('token', token, {
                httpOnly: true,           // Prevents access via JavaScript (mitigates XSS)
                secure: process.env.NODE_ENV === 'production', // Only sent over HTTPS in production
                sameSite: 'strict',       // Prevents CSRF attacks (recommended for auth cookies)
                maxAge: 604800,           // 7 days in seconds (7 * 24 * 60 * 60)
                path: '/',                // Available across entire site
            });
            response.cookies.set('role', user.role, {
                httpOnly: false,                 // This one can be accessible by JS if needed
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 604800,
                path: '/',
            });
            
            // Success: authenticated + cookie set
            return response;

        } finally {
            // Always release the connection back to the pool — prevents leaks
            if (conn) conn.release();
        }

    } catch (error) {
        // Log full error server-side for debugging (never expose to client)
        console.error('Login error 2:', error);

        // Return generic error — don't leak internal details
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}