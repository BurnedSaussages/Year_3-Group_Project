import {NextRequest, NextResponse} from "next/server";
import {get_token} from "@/app/api/utils";
import {verifyToken} from "@/app/lib/auth";
import pool from "@/app/lib/db";

export async function POST(request: NextRequest) {
    const [token, error] = get_token(request);
    if (error) return error;

    const payload = verifyToken(token);
    const userId = payload.userId;

    const { username, email, profile_icon } = await request.json();

    try {
        const conn = await pool.getConnection();

        const result = await pool.query(
            `UPDATE users SET username = ?, email = ?, profile_picture = ? WHERE user_id = ?`,
            [username, email, profile_icon, userId]
        );

        conn.release();

        return NextResponse.json(null, {status: 200});
    } catch (error) {
        console.log(error);
        return NextResponse.json({error}, {status: 401});
    }
}