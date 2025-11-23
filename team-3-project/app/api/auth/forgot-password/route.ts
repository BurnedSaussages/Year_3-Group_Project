// app/api/auth/forgot-password/route.ts
import { NextRequest, NextResponse } from 'next/server';
import pool from '@/app/lib/db';
import crypto from 'crypto';
import { Resend } from 'resend';
import PasswordResetEmail from '@/app/emails/PasswordResetEmail';
import React from 'react';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
    try {
        const { email } = await request.json();

        if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
            return NextResponse.json(
                { error: 'Valid email is required' },
                { status: 400 }
            );
        }

        const conn = await pool.getConnection();

        try {
            const [users]: any = await conn.query(
                'SELECT username FROM users WHERE email = ?',
                [email]
            );

            const token = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

            await conn.query(
                `INSERT INTO password_resets (email, token, expires_at)
                 VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE token = VALUES(token), expires_at = VALUES(expires_at)`,
                [email, token, expiresAt]
            );

            // Only send email if user exists — but always return same message
            if (users.length > 0) {
                const username = users[0].username;
                const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password?token=${token}`;

                await resend.emails.send({
                    from: 'Access Play <noreply@accessplay.app>',
                    to: email,
                    subject: 'Reset Your Access Play Password',
                    react: React.createElement(PasswordResetEmail, {
                        username,
                        resetLink,
                    }),
                });
            }
        } finally {
            conn.release();
        }

        return NextResponse.json({
            message: 'If your email is registered, you will receive a password reset link.',
        });
    } catch (error) {
        console.error('Forgot password error:', error);
        return NextResponse.json(
            { error: 'Something went wrong' },
            { status: 500 }
        );
    }
}