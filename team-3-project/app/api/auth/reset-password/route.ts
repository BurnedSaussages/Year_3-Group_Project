// app/api/auth/reset-password/route.ts
// Handles the final step of password reset: validates token → updates password
// Expects: { "token": "hex-string", "password": "newPassword123" }

import { NextRequest, NextResponse } from 'next/server';
import pool from '@/app/lib/db';
import { hashPassword } from '@/app/lib/auth'; // e.g., bcrypt, argon2, or scrypt wrapper

/**
 * POST /api/auth/reset-password
 * Submits a new password using a one-time reset token from email
 * Validates token, checks expiry, marks as used, and updates user password
 */
export async function POST(request: NextRequest) {
    try {
        // Parse request body
        const { token, password } = await request.json();

        // === Input Validation ===
        if (!token || !password) {
            return NextResponse.json(
                { error: 'Token and password are required' },
                { status: 400 }
            );
        }

        if (typeof password !== 'string' || password.length < 6) {
            return NextResponse.json(
                { error: 'Password must be at least 6 characters long' },
                { status: 400 }
            );
        }

        // Optional: Enforce stronger password policy (recommended)
        // if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) { ... }

        const conn = await pool.getConnection();

        try {
            // === Step 1: Find valid, unused reset token ===
            const [resets]: any = await conn.query(
                `SELECT email, expires_at 
                 FROM password_resets 
                 WHERE token = ? 
                   AND used = 0 
                 LIMIT 1`,
                [token]
            );

            // No valid unused token found
            if (!resets || resets.length === 0) {
                return NextResponse.json(
                    { error: 'Invalid or already used reset token' },
                    { status: 400 }
                );
            }

            const reset = resets[0];

            // === Step 2: Check token expiration ===
            const now = new Date();
            const expiresAt = new Date(reset.expires_at);

            if (expiresAt < now) {
                // Clean up expired token
                await conn.query(
                    'DELETE FROM password_resets WHERE token = ?',
                    [token]
                );

                return NextResponse.json(
                    { error: 'This reset link has expired' },
                    { status: 400 }
                );
            }

            // === Step 3: Hash the new password securely ===
            const hashedPassword = await hashPassword(password);

            // === Step 4: Update user's password in the database ===
            const [updateResult]: any = await conn.query(
                'UPDATE users SET password = ?, updated_at = NOW() WHERE email = ?',
                [hashedPassword, reset.email]
            );

            // If no user was found with that email (should be rare)
            if (updateResult.affectedRows === 0) {
                return NextResponse.json(
                    { error: 'User not found' },
                    { status: 404 }
                );
            }

            // === Step 5: Invalidate this token + clean up all tokens for this email ===
            // Prevents replay attacks and ensures one-time use
            await conn.query(
                'UPDATE password_resets SET used = 1, used_at = NOW() WHERE token = ?',
                [token]
            );

            // Optional but recommended: delete ALL reset tokens for this user
            // (in case multiple were generated)
            await conn.query(
                'DELETE FROM password_resets WHERE email = ?',
                [reset.email]
            );

            // === Success! ===
            return NextResponse.json(
                { message: 'Password reset successfully! You can now log in.' },
                { status: 200 }
            );

        } finally {
            // Always release DB connection — prevents leaks even on errors
            conn.release();
        }

    } catch (error: any) {
        // Log full error server-side (never expose details to client)
        console.error('Password reset error:', error);

        return NextResponse.json(
            { error: 'Something went wrong. Please try again later.' },
            { status: 500 }
        );
    }
}