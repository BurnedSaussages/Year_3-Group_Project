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

        // Query 1: Get game data with ratings from games table
        const gameRows = await conn.query(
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
                 g.vision_rating,
                 g.hearing_rating,
                 g.speech_rating,
                 g.motor_rating,
                 g.cognitive_rating,
                 GROUP_CONCAT(DISTINCT c.name SEPARATOR ', ') as categories
             FROM games g
                 LEFT JOIN game_categories gc ON g.game_id = gc.game_id
                 LEFT JOIN categories c ON gc.category_id = c.category_id
             WHERE g.game_id = ?
             GROUP BY g.game_id`,
            [gameId]
        );

        // Check if game exists
        if (!Array.isArray(gameRows) || gameRows.length === 0) {
            return NextResponse.json(
                { error: 'Game not found' },
                { status: 404 }
            );
        }

        const game = gameRows[0];

        // Query 2: Get review counts only from reviews table
        const reviewRows = await conn.query(
            `SELECT
                 COUNT(vision_rating) as vision_review_count,
                 COUNT(hearing_rating) as hearing_review_count,
                 COUNT(speech_rating) as speech_review_count,
                 COUNT(motor_rating) as motor_review_count,
                 COUNT(cognitive_rating) as cognitive_review_count,
                 COUNT(review_id) as total_review_count
             FROM reviews
             WHERE game_id = ?`,
            [gameId]
        );

        const reviewData = reviewRows[0] || {};

        // Query 3: Get tags for the game
        const tagRows = await conn.query(
            `SELECT t.name
             FROM tags t
             INNER JOIN game_tags gt ON t.tag_id = gt.tag_id
             WHERE gt.game_id = ?
             ORDER BY t.name`,
            [gameId]
        );

        // Extract tag names into an array
        const tags = Array.isArray(tagRows)
            ? tagRows.map((row: { name: string }) => row.name)
            : [];

        // Calculate overall rating from games table ratings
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

        // Return combined data
        return NextResponse.json({
            game_id: game.game_id,
            title: game.title,
            thumbnail: game.thumbnail,
            developer: game.developer,
            description: game.description,
            apple_link: game.apple_link,
            google_link: game.google_link,
            vision_accessible: game.vision_accessible,
            hearing_accessible: game.hearing_accessible,
            speech_accessible: game.speech_accessible,
            motor_accessible: game.motor_accessible,
            cognitive_accessible: game.cognitive_accessible,
            categories: game.categories,
            // Ratings from games table
            vision_rating: game.vision_rating,
            hearing_rating: game.hearing_rating,
            speech_rating: game.speech_rating,
            motor_rating: game.motor_rating,
            cognitive_rating: game.cognitive_rating,
            overall_rating: overallRating,
            // Review counts from reviews table
            vision_review_count: Number(reviewData.vision_review_count) || 0,
            hearing_review_count: Number(reviewData.hearing_review_count) || 0,
            speech_review_count: Number(reviewData.speech_review_count) || 0,
            motor_review_count: Number(reviewData.motor_review_count) || 0,
            cognitive_review_count: Number(reviewData.cognitive_review_count) || 0,
            total_review_count: Number(reviewData.total_review_count) || 0,
            // Tags from tags/game_tags tables
            tags: tags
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