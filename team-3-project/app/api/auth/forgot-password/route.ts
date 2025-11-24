// app/api/auth/forgot-password/route.ts
// This is a Next.js 13+ App Router API route that handles "Forgot Password" requests.
// It generates a secure reset token, stores it in the database, and sends a password reset email via Resend.

import { NextRequest, NextResponse } from 'next/server'; // Next.js server utilities for handling HTTP requests/responses
import pool from '@/app/lib/db';                         // Database connection pool (likely mysql2/promise)
import crypto from 'crypto';                             // Node.js built-in module for generating cryptographically secure random tokens
import { Resend } from 'resend';                         // Resend SDK for sending transactional emails
import PasswordResetEmail from '@/app/emails/PasswordResetEmail'; // React email component (rendered server-side)
import React from 'react';                               // Required for JSX in email templates when using Resend + React

// Initialize Resend client with API key from environment variables
const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * POST handler for /api/auth/forgot-password
 * Expects a JSON body: { "email": "user@example.com" }
 */
export async function POST(request: NextRequest) {
    try {
        // Parse and extract email from request body
        const { email } = await request.json();

        // Basic email format validation (prevents empty or clearly invalid emails)
        if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
            return NextResponse.json(
                { error: 'Valid email is required' },
                { status: 400 } // Bad Request
            );
        }

        // Acquire a connection from the MySQL connection pool
        const conn = await pool.getConnection();

        try {
            // Check if a user with this email exists
            // We SELECT only username to personalize the email later
            const [users]: any = await conn.query(
                'SELECT username FROM users WHERE email = ?',
                [email]
            );

            // Generate a cryptographically secure random token (64 characters hex)
            const token = crypto.randomBytes(32).toString('hex');

            // Set token expiration: 15 minutes from now
            const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

            // Insert or update the password reset record in the `password_resets` table
            // Uses ON DUPLICATE KEY UPDATE to handle cases where a previous token exists for this email
            await conn.query(
                `INSERT INTO password_resets (email, token, expires_at)
                 VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE token = VALUES(token), expires_at = VALUES(expires_at)`,
                [email, token, expiresAt]
            );

            // SECURITY BEST PRACTICE: Only send email if user actually exists,
            // but ALWAYS return the same generic success message regardless of existence
            // This prevents email enumeration attacks (attackers guessing valid emails)
            if (users.length > 0) {
                const username = users[0].username;

                // Construct the full password reset URL
                // Uses NEXT_PUBLIC_APP_URL so it works in both dev and production
                const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password?token=${token}`;

                // Send the password reset email using Resend
                // The email content is a React component rendered to static markup
                await resend.emails.send({
                    from: 'Access Play <noreply@accessplay.app>', // Verified sender in Resend
                    to: email,                                    // Recipient
                    subject: 'Reset Your Access Play Password',  // Email subject line
                    react: React.createElement(PasswordResetEmail, {
                        username,     // Pass username for personalization
                        resetLink,    // Pass the one-time reset link
                    }),
                });
            }

            // Always return the same neutral message (even if no user or email not sent)
            // This is critical for security — hides whether the email is registered
        } finally {
            // Always release the database connection back to the pool
            // Ensures no connection leaks even if an error occurs
            conn.release();
        }

        // Success response — intentionally vague for security
        return NextResponse.json({
            message: 'If your email is registered, you will receive a password reset link.',
        });

    } catch (error) {
        // Log the full error server-side for debugging (never expose details to client)
        console.error('Forgot password error:', error);

        // Return generic error message to the client
        return NextResponse.json(
            { error: 'Something went wrong' },
            { status: 500 } // Internal Server Error
        );
    }
}