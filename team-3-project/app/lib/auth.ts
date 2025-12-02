// app/lib/auth.ts
// Authentication utilities – password hashing + JWT handling

import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { cookies } from "next/headers";
import pool from "./data";

// ------------------------------------------------------------------
// 1. JWT secret (never commit the real one!)
// ------------------------------------------------------------------
const JWT_SECRET =
    process.env.JWT_SECRET || "super-secret-jwt-key-change-in-production";

// ------------------------------------------------------------------
// 2. Exact shape of the data we put inside the JWT
// ------------------------------------------------------------------
export interface AuthPayload {
    userId: number;
    role: string;
    iat?: number; // issued-at (added automatically by jwt.sign)
    exp?: number; // expiration (added automatically by jwt.sign)
}

// ------------------------------------------------------------------
// 3. Password hashing (bcrypt)
// ------------------------------------------------------------------
export async function hashPassword(password: string): Promise<string> {
    // 12 rounds is the current sweet spot (2025)
    return await bcrypt.hash(password, 12);
}

export async function verifyPassword(
    plain: string,
    hashed: string
): Promise<boolean> {
    return await bcrypt.compare(plain, hashed);
}

// ------------------------------------------------------------------
// 4. Generate JWT (7-day expiry)
// ------------------------------------------------------------------
export function generateToken(userId: number, role: string = "user"): string {
    return jwt.sign({ userId, role }, JWT_SECRET, {
        expiresIn: "7d",
        algorithm: "HS256",
    });
}

// ------------------------------------------------------------------
// 5. Verify & decode JWT – completely type-safe now
// ------------------------------------------------------------------
export function verifyToken(token: string): AuthPayload {
    // jwt.verify throws on invalid/expired/malformed tokens → perfect for us
    const decoded = jwt.verify(token, JWT_SECRET, {
        algorithms: ["HS256"],
    });

    // In very rare cases (some third-party issuers) decoded can be a string.
    // We don’t support that, so we throw early.
    if (typeof decoded === "string") {
        throw new Error("Invalid JWT payload format");
    }

    // At this point TypeScript knows decoded is an object, but we still
    // validate the fields we actually need.
    if (typeof decoded.userId !== "number") {
        throw new Error("JWT is missing or has invalid userId");
    }

    const role = typeof decoded.role === "string" ? decoded.role : "user";

    return {
        userId: decoded.userId,
        role,
        iat: decoded.iat,
        exp: decoded.exp,
    };
}
