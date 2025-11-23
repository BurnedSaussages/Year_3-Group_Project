import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/app/lib/auth';
import pool from '@/app/lib/db';

export async function GET(request: NextRequest) {
    const token = request.cookies.get('token')?.value;

    if (!token) {
        return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    try {
        const payload = verifyToken(token);
        const conn = await pool.getConnection();

        const users = await conn.query(
            'SELECT user_id, username, email, role FROM users WHERE user_id = ?',
            [payload.userId]
        );

        conn.release();

        if (!users || users.length === 0) {
            return NextResponse.json({ error: 'User not found' }, { status: 401 });
        }

        return NextResponse.json({ user: users[0] });
    } catch (error) {
        return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
}
