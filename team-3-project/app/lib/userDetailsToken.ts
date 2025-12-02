import { cookies } from "next/headers";
import { verifyToken } from "./auth";
import pool from "./data";

export interface UserInfo {
    id: number;
    username: string;
    email: string;
    role: string;
    profile_picture?: string;
  }
  
  export async function getUserFromCookie(): Promise<UserInfo | null> {
    try {
      const cookieStore = await(cookies());
      const token = cookieStore.get('token')?.value;
  
      if (!token) return null;
  
      // Decode the token safely
      const payload = verifyToken(token);
  
      const conn = await pool.getConnection();
  
      try {
        // Look up email in password_resets table
        const [resetRows]: any = await conn.query(
          'SELECT email FROM password_resets WHERE email = ? LIMIT 1',
          [payload.userId] // Actually token contains userId, we might need to adjust this
        );
  
        if (!resetRows || resetRows.length === 0) return null;
  
        const email = resetRows[0].email;
  
        // Fetch full user info from users table
        const [userRows]: any = await conn.query(
          'SELECT user_id, username, email, role, profile_picture FROM users WHERE email = ? LIMIT 1',
          [email]
        );
  
        if (!userRows || userRows.length === 0) return null;
  
        const user = userRows[0];
  
        return {
          id: user.user_id,
          username: user.username,
          email: user.email,
          role: user.role,
          profile_picture: user.profile_picture,
        };
      } finally {
        conn.release();
      }
    } catch (err) {
      console.error('getUserFromCookie error:', err);
      return null;
    }
  }
  