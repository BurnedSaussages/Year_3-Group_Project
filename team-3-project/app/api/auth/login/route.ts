import { NextRequest, NextResponse } from 'next/server';
import pool from '@/app/lib/db';
import { verifyPassword, generateToken } from '@/app/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
        }

        const conn = await pool.getConnection();

        const users = await conn.query(
            'SELECT user_id, username, email, password, role FROM users WHERE email = ?',
            [email]
        );

        conn.release();

        if (!users || users.length === 0) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        const user = users[0];
        const isValid = await verifyPassword(password, user.password);

        if (!isValid) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        const token = generateToken(user.user_id, user.role);

        const response = NextResponse.json({
            success: true,
            user: { id: user.user_id, username: user.username, email: user.email, role: user.role }
        });

        response.cookies.set('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 604800,
            path: '/',
        });

        return response;
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
