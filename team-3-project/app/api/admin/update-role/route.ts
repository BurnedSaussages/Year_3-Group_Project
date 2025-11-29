// app/api/admin/update-role/route.ts
import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/data";

export async function POST(req: Request) {
  const { userId, role } = await req.json();

  if (!userId || !role)
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  let conn;
  try {
    conn = await getConnection();
    await conn.query(
      "UPDATE users SET role = ? WHERE user_id = ?",
      [role, userId]
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  } finally {
    if (conn) conn.release();
  }
}
