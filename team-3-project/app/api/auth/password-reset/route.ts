import { NextRequest, NextResponse } from "next/server";
import pool from "@/app/lib/db";
import { hashPassword } from "@/app/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { token, password } = await request.json();

    if (!token || !password) {
      return NextResponse.json(
        { error: "Token and password are required" },
        { status: 400 }
      );
    }

    const conn = await pool.getConnection();
    try {
      // Check token in password_resets table
      const [results]: any = await conn.query(
        "SELECT email FROM password_resets WHERE token = ?",
        [token]
      );

      if (!results || results.length === 0) {
        // Token not found
        return NextResponse.json({ error: "Invalid token" }, { status: 400 });
      }
      console.log(results);
      const email = results.email;
      
      // Hash new password
      const hashedPassword = await hashPassword(password);

      // Update user's password
      await conn.query("UPDATE users SET password = ? WHERE email = ?", [
        hashedPassword,
        email,
      ]);

      // Delete used reset token
      await conn.query("DELETE FROM password_resets WHERE email = ?", [
        email,
      ]);

      return NextResponse.json({ message: "Password successfully reset!" });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error("Password reset error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
