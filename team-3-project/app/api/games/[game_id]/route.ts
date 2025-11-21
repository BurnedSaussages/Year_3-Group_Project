/**
 * API Route: GET /api/games/[game_id]
 *
 * Fetches detailed game information from the MariaDB database based on game ID.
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

        // Query game data with ratings from view
        const rows = await conn.query(
            `SELECT
                 g.game_id,
                 g.title,
                 g.thumbnail,
                 g.developer,
                 g.description,
                 g.apple_link,
                 g.google_link,
                 g.vision_accessible,
                 g.hearing_accessible,
                 g.speech_accessible,
                 g.motor_accessible,
                 g.cognitive_accessible,
                 grs.avg_vision_rating as vision_rating,
                 grs.avg_hearing_rating as hearing_rating,
                 grs.avg_speech_rating as speech_rating,
                 grs.avg_motor_rating as motor_rating,
                 grs.avg_cognitive_rating as cognitive_rating,
                 grs.vision_review_count,
                 grs.hearing_review_count,
                 grs.speech_review_count,
                 grs.motor_review_count,
                 grs.cognitive_review_count,
                 grs.total_review_count,
                 GROUP_CONCAT(c.name SEPARATOR ', ') as categories
             FROM games g
                 LEFT JOIN game_ratings_summary grs ON g.game_id = grs.game_id
                 LEFT JOIN game_categories gc ON g.game_id = gc.game_id
                 LEFT JOIN categories c ON gc.category_id = c.category_id
             WHERE g.game_id = ?
             GROUP BY g.game_id`,
            [gameId]
        );

        // Check if game exists
        if (!Array.isArray(rows) || rows.length === 0) {
            return NextResponse.json(
                { error: 'Game not found' },
                { status: 404 }
            );
        }

        const game = rows[0];

        // Calculate overall rating
        const ratings = [
            game.vision_rating,
            game.hearing_rating,
            game.speech_rating,
            game.motor_rating,
            game.cognitive_rating
        ].filter(r => r !== null);

        const overallRating = ratings.length > 0
            ? ratings.reduce((sum, r) => sum + Number(r), 0) / ratings.length
            : null;

        // Return game data
        return NextResponse.json({
            ...game,
            overall_rating: overallRating,
            vision_review_count: Number(game.vision_review_count) || 0,
            hearing_review_count: Number(game.hearing_review_count) || 0,
            speech_review_count: Number(game.speech_review_count) || 0,
            motor_review_count: Number(game.motor_review_count) || 0,
            cognitive_review_count: Number(game.cognitive_review_count) || 0,
            total_review_count: Number(game.total_review_count) || 0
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