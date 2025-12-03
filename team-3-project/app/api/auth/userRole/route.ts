import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/app/lib/auth';
import pool from '@/app/lib/db';

/**
 * GET /api/auth/me
 * Protected route — checks for valid JWT in httpOnly cookie
 * Returns only the user's role
 */
export async function GET(request: NextRequest) {
    const token = request.cookies.get('token')?.value;

    if (!token) {
        return NextResponse.json(
            { role: 'guest' },
            { status: 200 }
        );
    }

    try {
        // Verify JWT and get userId
        const payload = verifyToken(token);
        const userId = payload.userId;
        if (!userId) throw new Error('Invalid token payload');

        const conn = await pool.getConnection();
        try {
            const [user]: any = await conn.query(
                `SELECT role FROM users WHERE user_id = ? LIMIT 1`,
                [userId]
            );

            return NextResponse.json({
                role: user?.role || 'guest',
            });
        } finally {
            conn.release();
        }
    } catch (error) {
        return NextResponse.json(
            { role: 'guest' },
            { status: 200 }
        );
    }
}
