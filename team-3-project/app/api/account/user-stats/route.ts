import {NextRequest, NextResponse} from "next/server";
import {get_token} from "@/app/api/utils";
import {verifyToken} from "@/app/lib/auth";
import pool from "@/app/lib/db";
import {ReturnUserStats} from "@/app/shared_types";

export async function GET(request: NextRequest) {
    const [token, error] = get_token(request);
    if (error) return error;

    const payload = verifyToken(token);
    const userId = payload.userId;

    try {
        const conn = await pool.getConnection();

        // const [user] = await conn.query(
        //     'SELECT username, email FROM users WHERE user_id = ? LIMIT 1',
        //     [userId]
        // );
        //
        // if (!user.username || !user.email) {
        //     return NextResponse.json({ error: 'Username and email required' }, { status: 400 });
        // }

        // Count reviews
        const reviewCount = await conn.query(
            `SELECT * FROM reviews WHERE user_id = ?`,
            [userId]
        );

        // Count liked games (favourites)
        const likeCount = await conn.query(
            `SELECT * FROM favourites WHERE user_id = ?`,
            [userId]
        );

        conn.release();

        return NextResponse.json<ReturnUserStats>({ success: true, stats: { review_count: reviewCount.length, like_count: likeCount.length }});
    } catch (error) {
        console.log(error);
        return NextResponse.json({error}, {status: 401});
    }
}