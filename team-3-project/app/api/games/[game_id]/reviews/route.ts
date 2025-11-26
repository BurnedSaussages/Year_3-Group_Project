/**
 * API Route: GET /api/games/[game_id]/reviews
 *
 * Fetches all reviews for a specific game from the MariaDB database.
 */

import { NextRequest, NextResponse } from 'next/server';
import pool from '@/app/lib/data';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ game_id: string }> }
) {
    let conn;

    try {
        const { game_id: gameId } = await params;

        // Validate game_id
        if (!gameId || isNaN(Number(gameId))) {
            return NextResponse.json(
                { error: 'Invalid game ID' },
                { status: 400 }
            );
        }

        // Get connection from pool
        conn = await pool.getConnection();

        // Query: Get all reviews for the game from view
        const reviewRows = await conn.query(
            `SELECT * FROM review_details WHERE game_id = ? ORDER BY date_created DESC`,
            [gameId]
        );

        // Format reviews data
        const reviews = Array.isArray(reviewRows) ? reviewRows.map(review => ({
            review_id: review.review_id,
            user_id: review.user_id,
            username: review.username,
            profile_picture: review.profile_picture,
            review_text: review.review_text,
            created_at: review.date_created,
            vision_rating: review.vision_rating,
            hearing_rating: review.hearing_rating,
            speech_rating: review.speech_rating,
            motor_rating: review.motor_rating,
            cognitive_rating: review.cognitive_rating,
            helpful_count: review.helpful_count || 0,
            reply_count: Number(review.reply_count) || 0
        })) : [];

        // Return reviews data
        return NextResponse.json({
            reviews: reviews,
            total_count: reviews.length
        }, { status: 200 });

    } catch (error) {
        console.error('Database error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    } finally {
        // Release connection back to pool
        if (conn) {
            conn.release();
        }
    }
}