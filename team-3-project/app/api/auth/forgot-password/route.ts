// app/api/auth/forgot-password/route.ts
// This is a Next.js 13+ App Router API route that handles "Forgot Password" requests.
// It generates a secure reset token, stores it in the database, and sends a password reset email via Resend.

import { NextRequest, NextResponse } from 'next/server'; // Next.js server utilities for handling HTTP requests/responses
import pool from '@/app/lib/db';                         // Database connection pool (likely mysql2/promise)
import crypto from 'crypto';                             // Node.js built-in module for generating cryptographically secure random tokens
import PasswordResetEmail from '@/app/emails/PasswordResetEmail'; // React email component (rendered server-side)
import React from 'react'; 
import nodemailer from "nodemailer";

interface PasswordResetEmailProps {
    username: string;     // User's display name (e.g., "john_doe")
    resetLink: string;    // Full one-time password reset URL (includes token)
}
// Initialize Resend client with API key from environment variables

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

            // Insert or update the password reset record in the `password_resets` table
            // Uses ON DUPLICATE KEY UPDATE to handle cases where a previous token exists for this email
            await conn.query(
                `INSERT INTO password_resets (email, token)
                 VALUES (?, ?)
                 ON DUPLICATE KEY UPDATE token = VALUES(token)`,
                [email, token]
            );

            // SECURITY BEST PRACTICE: Only send email if user actually exists,
            // but ALWAYS return the same generic success message regardless of existence
            // This prevents email enumeration attacks (attackers guessing valid emails)
            console.log(users)
            if (users) {
                console.log(users)
                console.log(email)

                // Construct the full password reset URL
                // Uses NEXT_PUBLIC_APP_URL so it works in both dev and production
                const resetLink = `http://localhost:3000/login/password-reset?token=${token}`;

                // Send the password reset email using Resend
                // The email content is a React component rendered to static markup

                // await resend.emails.send({
                //     from: 'Access Play <noreply@accessplay.app>', // Verified sender in Resend
                //     to: email,                                    // Recipient
                //     subject: 'Reset Your Access Play Password',  // Email subject line
                //     react: React.createElement(PasswordResetEmail, {
                //         username,     // Pass username for personalization
                //         resetLink,    // Pass the one-time reset link
                //     }),
                // });
                const transporter = nodemailer.createTransport({
                    service: 'gmail',
                    auth: {
                      user: process.env.SMTP_USER,
                      pass: process.env.SMTP_PASS, // use App Password if 2FA is on
                    },
                });
                await transporter.sendMail({
                    from: process.env.SMTP_USER,
                    to: email,
                    subject: 'Reset Your Access Play Password',
                    text: `Hi ${users.username}, click this link to reset your password: ${resetLink}`,
                    html: `
                      <div style="font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color:#f6f9fc; padding:40px 20px; margin:0;">
                        <div style="max-width:600px; margin:0 auto; background-color:#fff; border-radius:12px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.1);">
                          <div style="background:linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%); padding:40px 20px; text-align:center; color:white;">
                            <h1 style="margin:0; font-size:32px; font-weight:bold;">Access Play</h1>
                          </div>
                          <div style="padding:40px 30px;">
                            <h2 style="font-size:24px; color:#1a1a1a; margin:0 0 20px 0; font-weight:600;">Password Reset Request</h2>
                            <p style="font-size:16px; color:#444; line-height:1.6; margin:0 0 20px 0;">Hi <strong>${users.username}</strong>,</p>
                            <p style="font-size:16px; color:#444; line-height:1.6; margin:0 0 30px 0;">We received a request to reset your Access Play password. Click the button below to create a new one:</p>
                            <div style="text-align:center; margin:40px 0;">
                              <a href="${resetLink}" target="_blank" rel="noopener noreferrer"
                                style="background-color:#7c3aed; color:white; font-size:18px; font-weight:bold; text-decoration:none; padding:16px 40px; border-radius:50px; display:inline-block; box-shadow:0 4px 15px rgba(124, 58, 237, 0.4);">
                                Reset Your Password
                              </a>
                            </div>
                            <p style="font-size:14px; color:#888; line-height:1.6; margin:20px 0 0 0;">If you didn’t request this, you can safely ignore this email.</p>
                          </div>
                          <div style="background-color:#f8f9fa; padding:20px; text-align:center; font-size:12px; color:#999; border-top:1px solid #eee;">
                            <p style="margin:8px 0;">© 2025 Access Play. All rights reserved.</p>
                            <p style="margin:8px 0;">If you’re having trouble clicking the button, copy and paste this link:<br/>
                              <a href="${resetLink}" style="color:#7c3aed; word-break:break-all; text-decoration:underline;">${resetLink}</a>
                            </p>
                          </div>
                        </div>
                      </div>
                    `,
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