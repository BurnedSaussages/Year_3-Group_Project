// app/api/auth/mock-oauth/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { generateToken } from '@/app/lib/auth';
import pool from '@/app/lib/db';

const MOCK_USERS = {
    google: { username: 'google_user', email: 'google@example.com', role: 'USER' },
    apple:  { username: 'apple_user',  email: 'apple@example.com',  role: 'USER' },
} as const;

export async function GET(request: NextRequest) {
    const provider = request.nextUrl.searchParams.get('provider');

    if (!provider || !['google', 'apple'].includes(provider)) {
        return NextResponse.redirect(new URL('/auth', request.url));
    }

    const { username, email, role } = MOCK_USERS[provider as keyof typeof MOCK_USERS];
    let userId = 999999; // fallback

    try {
        const conn = await pool.getConnection();

        // Try to find existing mock user
        const rows = await conn.query('SELECT user_id FROM users WHERE email = ?', [email]);
        if (Array.isArray(rows) && rows.length > 0) {
            userId = rows[0].user_id;
        } else {
            // Create the mock user
            const result = await conn.query(
                'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
                [username, email, 'MOCK_OAUTH_USER', role]
            );
            userId = result.insertId;
        }

        conn.release();
        console.log(`Mock ${provider} login → user_id: ${userId}`);
    } catch (err: any) {
        console.error('Mock OAuth DB error (still logging in):', err.message || err);
        // Even if DB is down → we continue with fallback ID
    }

    // Always generate a valid token
    const token = generateToken(userId, role);

    const response = NextResponse.redirect(new URL('/dashboard', request.url));

    response.cookies.set('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 604800,
        path: '/',
    });

    return response;
}