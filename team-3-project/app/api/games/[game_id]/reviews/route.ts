/**
 * API Route: GET /api/games/[game_id]/reviews
 *
 * Fetches reviews for a specific game with server-side sorting and pagination.
 *
 * Query parameters:
 * - sort: 'recent' | 'helpful' | 'vision_rating' | 'hearing_rating' | 'speech_rating' | 'motor_rating' | 'cognitive_rating'
 * - limit: number of reviews to return (default: all)
 * - offset: number of reviews to skip (default: 0)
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

        // Get query parameters
        // https://nextjs.org/docs/app/api-reference/functions/next-request#nexturl
        const searchParams = request.nextUrl.searchParams;
        const sortBy = searchParams.get('sort') || 'recent';
        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt
        const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : null;
        const offset = searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0;

        // Determine ORDER BY clause based on sort parameter
        let orderByClause: string;
        switch (sortBy) {
            case 'helpful':
                orderByClause = 'ORDER BY helpful_count DESC, date_created DESC';
                break;
            case 'vision_rating':
                orderByClause = 'ORDER BY vision_rating DESC, date_created DESC';
                break;
            case 'hearing_rating':
                orderByClause = 'ORDER BY hearing_rating DESC, date_created DESC';
                break;
            case 'speech_rating':
                orderByClause = 'ORDER BY speech_rating DESC, date_created DESC';
                break;
            case 'motor_rating':
                orderByClause = 'ORDER BY motor_rating DESC, date_created DESC';
                break;
            case 'cognitive_rating':
                orderByClause = 'ORDER BY cognitive_rating DESC, date_created DESC';
                break;
            case 'recent':
            default:
                orderByClause = 'ORDER BY date_created DESC';
                break;
        }

        // Build pagination clause
        const paginationClause = limit !== null ? `LIMIT ${limit} OFFSET ${offset}` : '';

        // Get connection from pool
        conn = await pool.getConnection();

        // Get total count of reviews for this game
        const countRows = await conn.query(
            `SELECT COUNT(*) as total FROM review_details WHERE game_id = ?`,
            [gameId]
        );
        const totalCount = countRows[0]?.total || 0;

        // Get paginated and sorted reviews
        const reviewRows = await conn.query(
            `SELECT * FROM review_details 
             WHERE game_id = ? 
             ${orderByClause} 
             ${paginationClause}`,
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
            total_count: Number(totalCount)
        }, { status: 200 });

    } catch (error) {
        console.error('Database error:', error);
        console.error('Error details:', {
            message: error instanceof Error ? error.message : 'Unknown error',
            stack: error instanceof Error ? error.stack : undefined,
            fullError: error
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