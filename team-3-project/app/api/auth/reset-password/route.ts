// app/api/auth/reset-password/route.ts
import { NextRequest, NextResponse } from 'next/server';
import pool from '@/app/lib/db';
import { hashPassword } from '@/app/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const { token, password } = await request.json();

        if (!token || !password || password.length < 6) {
            return NextResponse.json(
                { error: 'Token and a strong password are required' },
                { status: 400 }
            );
        }

        const conn = await pool.getConnection();

        try {
            const [resets]: any = await conn.query(
                'SELECT email, expires_at FROM password_resets WHERE token = ? AND used = 0',
                [token]
            );

            if (resets.length === 0) {
                return NextResponse.json(
                    { error: 'Invalid or expired reset token' },
                    { status: 400 }
                );
            }

            const reset = resets[0];

            if (new Date(reset.expires_at) < new Date()) {
                await conn.query('DELETE FROM password_resets WHERE token = ?', [token]);
                return NextResponse.json(
                    { error: 'This reset link has expired' },
                    { status: 400 }
                );
            }

            const hashedPassword = await hashPassword(password);

            const [result]: any = await conn.query(
                'UPDATE users SET password = ? WHERE email = ?',
                [hashedPassword, reset.email]
            );

            if (result.affectedRows === 0) {
                return NextResponse.json(
                    { error: 'User not found' },
                    { status: 404 }
                );
            }

            // Mark token as used + clean up all tokens for this email
            await conn.query(
                'UPDATE password_resets SET used = 1 WHERE token = ?',
                [token]
            );
            await conn.query(
                'DELETE FROM password_resets WHERE email = ?',
                [reset.email]
            );

            return NextResponse.json({
                message: 'Password reset successfully!',
            });
        } finally {
            conn.release();
        }
    } catch (error: any) {
        console.error('Reset password error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}