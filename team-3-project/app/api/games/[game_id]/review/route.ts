import { NextRequest, NextResponse } from 'next/server';
import pool from '@/app/lib/data';

interface ReviewPayload {
    visionRating: number | null;
    hearingRating: number | null;
    speechRating: number | null;
    motorRating: number | null;
    cognitiveRating: number | null;
    reviewText: string;
    userId?: number;
}

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ game_id: string }> }
): Promise<NextResponse> {
    let conn;

    try {
        const { game_id: gameIdParam } = await params;
        const gameId = Number(gameIdParam);

        if (!gameId || Number.isNaN(gameId)) {
            return NextResponse.json({ error: 'Invalid game ID' }, { status: 400 });
        }

        const body = (await request.json()) as ReviewPayload;
        const {
            visionRating,
            hearingRating,
            speechRating,
            motorRating,
            cognitiveRating,
            reviewText,
            userId
        } = body;

        const ratingEntries = {
            visionRating,
            hearingRating,
            speechRating,
            motorRating,
            cognitiveRating
        };

        for (const [key, value] of Object.entries(ratingEntries)) {
            // Allow null for N/A (not applicable) or integer ratings between 1-5
            if (value !== null && (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 5)) {
                return NextResponse.json({ error: `Invalid ${key}` }, { status: 400 });
            }
        }

        if (!reviewText || typeof reviewText !== 'string') {
            return NextResponse.json({ error: 'Review text is required' }, { status: 400 });
        }

        const trimmedReview = reviewText.trim();
        if (trimmedReview.length < 10 || trimmedReview.length > 300) {
            return NextResponse.json(
                { error: 'Review text must be between 10 and 300 characters' },
                { status: 400 }
            );
        }

        const resolvedUserId = typeof userId === 'number' ? userId : 1;

        conn = await pool.getConnection();

        // Insert the new review row
        await conn.query(
            `INSERT INTO reviews (
                game_id,
                user_id,
                cognitive_rating,
                hearing_rating,
                motor_rating,
                speech_rating,
                vision_rating,
                review_text
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                gameId,
                resolvedUserId,
                cognitiveRating,
                hearingRating,
                motorRating,
                speechRating,
                visionRating,
                trimmedReview
            ]
        );

        // Recalculate accessibility ratings for this game and update games table
        const averageRows = await conn.query(
            `SELECT
                AVG(vision_rating)   AS vision_avg,
                AVG(hearing_rating)  AS hearing_avg,
                AVG(speech_rating)   AS speech_avg,
                AVG(motor_rating)    AS motor_avg,
                AVG(cognitive_rating) AS cognitive_avg
             FROM reviews
             WHERE game_id = ?`,
            [gameId]
        );

        const averages = Array.isArray(averageRows) && averageRows.length > 0 ? averageRows[0] : {};

        const toIntegerOrNull = (value: unknown) =>
            value === null || value === undefined ? null : Math.round(Number(value));

        await conn.query(
            `UPDATE games
             SET
                vision_rating    = ?,
                hearing_rating   = ?,
                speech_rating    = ?,
                motor_rating     = ?,
                cognitive_rating = ?
             WHERE game_id = ?`,
            [
                toIntegerOrNull(averages.vision_avg),
                toIntegerOrNull(averages.hearing_avg),
                toIntegerOrNull(averages.speech_avg),
                toIntegerOrNull(averages.motor_avg),
                toIntegerOrNull(averages.cognitive_avg),
                gameId
            ]
        );

        return NextResponse.json({ message: 'Review submitted' }, { status: 201 });
    } catch (error) {
        console.error('Error saving review:', error);
        return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 });
    } finally {
        if (conn) {
            conn.release();
        }
    }
}

