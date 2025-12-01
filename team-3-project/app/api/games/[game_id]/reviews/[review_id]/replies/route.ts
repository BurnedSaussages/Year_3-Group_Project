/**
 * API Route: GET /api/games/[game_id]/reviews/[review_id]/replies
 *
 * Fetches all replies for a specific review from the MariaDB database.
 *
 */

import { NextRequest, NextResponse } from 'next/server';
import pool from '@/app/lib/data';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ game_id: string; review_id: string }> }
) {
    let conn;

    try {
        const { review_id: reviewId } = await params;

        // Validate review_id
        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/isNaN
        if (!reviewId || isNaN(Number(reviewId))) {
            return NextResponse.json(
                { error: 'Invalid review ID' },
                { status: 400 }
            );
        }

        // Get connection from pool
        conn = await pool.getConnection();

        // Get all replies for the review from view
        const replyRows = await conn.query(
            `SELECT *
             FROM review_reply_details
             WHERE review_id = ?
             ORDER BY date_created`,
            [reviewId]
        );

        // Format replies data
        const replies = Array.isArray(replyRows) ? replyRows.map(reply => ({
            review_reply_id: reply.review_reply_id,
            review_id: reply.review_id,
            user_id: reply.user_id,
            username: reply.username,
            profile_picture: reply.profile_picture,
            review_text: reply.review_text,
            created_at: reply.date_created,
            likes: Number(reply.likes) || 0
        })) : [];

        // Return replies data
        return NextResponse.json({
            replies: replies,
            total_count: replies.length
        }, { status: 200 });

    } catch (error) {
        console.error('Database error:', error);
        console.error('Error details:', {
            message: error instanceof Error ? error.message : 'Unknown error',
            stack: error instanceof Error ? error.stack : undefined
        });
        return NextResponse.json(
            {
                error: 'Internal server error',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    } finally {
        // Release connection back to pool
        if (conn) {
            conn.release();
        }
    }
}