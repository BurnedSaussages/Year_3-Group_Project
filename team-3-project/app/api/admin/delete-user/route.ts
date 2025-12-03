import { NextRequest, NextResponse } from 'next/server';
import mariadb from '@/app/lib/data'; // or wherever your pool is exported

const pool = mariadb; // your existing pool

export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const conn = await pool.getConnection();

    try {
      // Delete the user
      await conn.query('DELETE FROM users WHERE user_id = ?', [userId]);

      return NextResponse.json({ success: true });
    } finally {
      if (conn) conn.release();
    }
  } catch (err) {
    console.error('Error deleting user:', err);
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
}
