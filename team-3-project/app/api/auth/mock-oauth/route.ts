// app/api/auth/mock-oauth/route.ts
// Mock OAuth provider endpoint (Google & Apple) for local development and demos
// Simulates "Sign in with Google/Apple" without real OAuth flow
// Automatically logs in or creates a mock user and sets authenticated session

import { NextRequest, NextResponse } from 'next/server';
import { generateToken } from '@/app/lib/auth';   // JWT generation utility
import pool from '@/app/lib/db';                 // MySQL connection pool

// Predefined mock users for each supported provider
// These represent fake accounts that will be used in development
const MOCK_USERS = {
    google: { username: 'google_user', email: 'google@example.com', role: 'USER' },
    apple:  { username: 'apple_user',  email: 'apple@example.com',  role: 'USER' },
} as const;

// Allow only these providers — prevents open redirect attacks
type SupportedProvider = keyof typeof MOCK_USERS;

/**
 * GET /api/auth/mock-oauth?provider=google
 *     /api/auth/mock-oauth?provider=apple
 *
 * Simulates successful OAuth login for development/demo purposes
 * Finds or creates a mock user → generates JWT → redirects to dashboard
 */
export async function GET(request: NextRequest) {
    // Extract the 'provider' query parameter (e.g., ?provider=google)
    const provider = request.nextUrl.searchParams.get('provider') as SupportedProvider | null;

    // Validate provider: must be present and one of the allowed values
    if (!provider || !['google', 'apple'].includes(provider)) {
        // Invalid or missing provider → redirect to login page (safe fallback)
        return NextResponse.redirect(new URL('/auth', request.url));
    }

    // Get mock user data for the selected provider
    const { username, email, role } = MOCK_USERS[provider];

    // Default fallback user ID (used only if DB is completely unavailable)
    let userId: number = 999999;

    try {
        // Acquire database connection
        const conn = await pool.getConnection();

        try {
            // Step 1: Check if this mock OAuth user already exists in DB
            const [rows]: any = await conn.query(
                'SELECT user_id FROM users WHERE email = ? LIMIT 1',
                [email]
            );

            if (Array.isArray(rows) && rows.length > 0) {
                // User exists → reuse their real user_id
                userId = rows[0].user_id;
            } else {
                // Step 2: User doesn't exist → create a new mock account
                // Password is set to a dummy value since OAuth users don't use password login
                const [result]: any = await conn.query(
                    'INSERT INTO users (username, email, password, role, created_at) VALUES (?, ?, ?, ?, NOW())',
                    [username, email, 'MOCK_OAUTH_USER', role]
                );

                // Get the newly inserted user ID
                userId = result.insertId || result.affectedRows > 0 ? Date.now() : userId;
            }

            console.log(`Mock ${provider} OAuth → Logged in as user_id: ${userId} (${email})`);
        } finally {
            // Always release connection — critical for connection pool health
            conn.release();
        }
    } catch (err: any) {
        // If database is down or unreachable (common in early dev), we still allow login
        // This makes development frictionless — mock login works even without DB
        console.error('Mock OAuth DB error (continuing with fallback ID):', err.message || err);
        // userId remains 999999 → token will still be valid if your JWT verification allows it
    }

    // Generate a real JWT token using the (possibly fallback) user ID and role
    // Your protected routes should validate the token signature, not just the ID
    const token = generateToken(userId, role);

    // Redirect user to the main app dashboard after "successful login"
    const response = NextResponse.redirect(new URL('/dashboard', request.url));

    // Set the authenticated session via secure HTTP-only cookie
    response.cookies.set('token', token, {
        httpOnly: true,                    // Prevent XSS access
        secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
        sameSite: 'strict',                // Strong CSRF protection
        maxAge: 604800,                    // 7 days
        path: '/',                         // Available site-wide
    });

    return response;
}