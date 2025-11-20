/**
 * API Route: GET /api/games/[game_id]
 *
 * Fetches detailed game information from the MariaDB database based on game ID.
 *
 * Returns game data including:
 * - title
 * - thumbnail
 * - developer
 * - description
 * - categories (joined from categories table)
 * - apple_link
 * - google_link
 * - accessibility flags (vision, hearing, speech, motor, cognitive)
 *
 * @param game_id - The ID of the game to fetch (from URL parameter)
 * @returns JSON response with game data or error message
 */

import { NextRequest, NextResponse } from 'next/server';
import pool from '@/app/lib/data';

/**
 * GET handler for fetching game data
 *
 * @param request - The incoming request object
 * @param params - URL parameters containing game_id
 * @returns JSON response with game data (200), error (400/404), or server error (500)
 *
 * @example
 * // Request: GET /api/games/1
 * // Response: { title: "A Blind Legend", categories: "Action, Adventure", vision_accessible: true, ... }
 *
 * @example
 * // Request: GET /api/games/663738
 * // Response: { error: "Game not found" } (404)
 */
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

        // Query to fetch game data with categories and accessibility info
        const rows = await conn.query(
            `SELECT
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
                 GROUP_CONCAT(c.name SEPARATOR ', ') as categories
             FROM games g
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

        // Return game data
        return NextResponse.json(rows[0], { status: 200 });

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