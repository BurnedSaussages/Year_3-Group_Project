// app/api/auth/signup/route.ts
// This is a Next.js 13+ App Router API route that handles user registration (signup)
// It receives a POST request with username, email, and password, validates the data,
// checks for duplicates, hashes the password, stores the user in the database,
// generates a JWT token, and sets it as an HTTP-only cookie.

import { NextRequest, NextResponse } from 'next/server';     // Next.js server utilities for handling requests/responses
import pool from '@/app/lib/db';                             // Database connection pool (likely mysql2/promise)
import { hashPassword, generateToken } from '@/app/lib/auth'; // Utility functions for password hashing and JWT creation

/**
 * POST handler for user signup
 * Route: POST /api/auth/signup
 */
export async function POST(request: NextRequest) {
    try {
        // Parse JSON body from the incoming request
        const { username, email, password } = await request.json();

        // -------------------------------
        // Basic input validation
        // -------------------------------
        if (!username || !email || !password) {
            // If any required field is missing, return 400 Bad Request
            return NextResponse.json(
                { error: 'All fields are required' },
                { status: 400 }
            );
        }

        // Enforce a minimum password length for security
        if (password.length < 6) {
            return NextResponse.json(
                { error: 'Password must be at least 6 characters' },
                { status: 400 }
            );
        }

        // Acquire a connection from the MySQL connection pool
        const conn = await pool.getConnection();

        try {
            // -------------------------------
            // Check for existing user (by email or username)
            // -------------------------------
            const existingUser = await conn.query(
                'SELECT user_id FROM users WHERE email = ? OR username = ?',
                [email, username]
            );

            // Note: mysql2 returns rows as an array (even if empty)
            if (existingUser.length > 0) {
                // User already exists → conflict
                return NextResponse.json(
                    { error: 'User already exists' },
                    { status: 409 } // 409 Conflict is semantically correct for duplicate resource
                );
            }

            // -------------------------------
            // Hash the plain-text password (using bcrypt or similar)
            // -------------------------------
            const hashedPassword = await hashPassword(password);

            // -------------------------------
            // Insert the new user into the database
            // Default role is 'USER' (can be 'ADMIN' for privileged accounts)
            // -------------------------------
            const result = await conn.query(
                'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
                [username, email, hashedPassword, 'USER']
            );

            // result.insertId contains the auto-incremented user ID of the newly created user
            const userId = Number(result.insertId);

            // -------------------------------
            // Generate a JWT token containing user ID and role
            // This token will be used for authentication in subsequent requests
            // -------------------------------
            const token = generateToken(userId, 'USER');

            // -------------------------------
            // Create successful response and set JWT as an HTTP-only cookie
            // -------------------------------
            const response = NextResponse.json({ success: true });

            response.cookies.set('token', token, {
                httpOnly: true,        // Prevents access via JavaScript (mitigates XSS)
                secure: process.env.NODE_ENV === 'production', // Only send over HTTPS in production
                sameSite: 'strict',    // Protects against CSRF attacks
                maxAge: 604800,        // 7 days in seconds (7 * 24 * 60 * 60)
                path: '/',             // Available across the entire site
            });

            // Return the response with the cookie set
            return response;
        } finally {
            // Always release the connection back to the pool, even if an error occurs
            conn.release();
        }
    } catch (error) {
        // -------------------------------
        // Global error handler
        // -------------------------------
        console.error('Signup error:', error);

        // In production, you might want to hide detailed error messages
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}