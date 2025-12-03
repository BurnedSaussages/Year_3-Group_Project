// app/api/auth/me/route.ts
import { NextRequest, NextResponse } from 'next/server';
import pool from '@/app/lib/db';
import { verifyToken } from '@/app/lib/auth';

export type User = {
    user_id: number;
    username: string;
    email: string;
    password: string;
    role: string;
    profile_picture: string | null;
};

/**
 * GET /api/auth/me
 * Reads JWT token from HTTP-only cookie, verifies it, and returns user info
 */
export async function GET(request: NextRequest) {
    try {
        // Read token from cookie
        const token = request.cookies.get('token')?.value;

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify JWT token
        const decoded = verifyToken(token); // should return { userId, role } or throw if invalid

        if (!decoded || !decoded.userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get user data from database
        const conn = await pool.getConnection();
        try {
            const rows: User[] = await conn.query(
                'SELECT user_id, username, email, password, role, profile_picture FROM users WHERE user_id = ? LIMIT 1',
                [decoded.userId]
            );

            const user = rows[0];
            if (!user) {
                return NextResponse.json({ error: 'User not found' }, { status: 404 });
            }

            // Exclude password before sending response
            const { password, ...safeUser } = user;

            return NextResponse.json({ user: safeUser });

        } finally {
            if (conn) conn.release();
        }

    } catch (err) {
        console.error('Error fetching user:', err);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
