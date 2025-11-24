// app/lib/auth.ts
// Authentication utilities: password hashing + JWT handling

import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

// Use a strong random key in production via environment variable
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-jwt-key-change-in-production";

/** Hash a password using bcrypt (cost factor 10) */
export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
}

/** Verify a plaintext password against a stored hash */
export async function verifyPassword(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
}

/** Generate a JWT token (valid for 7 days) */
export function generateToken(userId: number, role: string = "user"): string {
    return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: "7d" });
}

/** Verify and decode a JWT token */
export function verifyToken(token: string): { userId: number; role: string } {
    return jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] }) as {
        userId: number;
        role: string;
    };
}