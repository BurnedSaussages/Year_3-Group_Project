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

