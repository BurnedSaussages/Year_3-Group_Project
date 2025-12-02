/**
 * Game Details Page
 *
 * Displays detailed information about a specific game including:
 * - Game thumbnail, title, developer, categories, and metadata
 * - Accessibility support badges
 * - Store links (Apple App Store and Google Play)
 * - User ratings (overall and by accessibility category)
 * - Full game description
 * - Accessibility details (tags)
 * - Game reviews
 *
 * Data is fetched from the MariaDB database via API route.
 */

'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter, usePathname } from 'next/navigation';
import styles from '@/styles/game-details.module.css';
import GameInfo from '@/components/games/details-page/gameInfo';
import Ratings from '@/components/games/details-page/ratings';
import Description from '@/components/games/details-page/description';
import TagsList from '@/components/games/details-page/tagsList';
import { useVoiceCommands } from '@/components/games/details-page/useVoiceCommands';
import Loading from '@/components/games/details-page/loading';
import Error from '@/components/games/details-page/error';
import Reviews from "@/components/games/details-page/reviews";

/**
 * Interface for game data returned from the API
 */
interface GameData {
    title: string;
    thumbnail: string;
    developer: string;
    description: string;
    categories: string | null;
    apple_link: string | null;
    google_link: string | null;
    vision_accessible: boolean;
    hearing_accessible: boolean;
    speech_accessible: boolean;
    motor_accessible: boolean;
    cognitive_accessible: boolean;
    vision_rating: number | null;
    hearing_rating: number | null;
    speech_rating: number | null;
    motor_rating: number | null;
    cognitive_rating: number | null;
    overall_rating: number | null;
    vision_review_count: number;
    hearing_review_count: number;
    speech_review_count: number;
    motor_review_count: number;
    cognitive_review_count: number;
    total_review_count: number;
    tags: string[];
}

/**
 * Game Detail Page Component
 *
 * Fetches game data based on the game_id URL parameter and displays it in a structured layout.
 * Handles loading and error states appropriately.
 *
 * @returns the game details page with all game information
 */
export default function Page() {
    const router = useRouter();
    // https://nextjs.org/docs/app/api-reference/functions/use-pathname
    const pathname = usePathname();
    const params = useParams();
    const gameId = params?.game_id as string;

    //
    const isAdmin = pathname?.startsWith('/admin') || false;

    // State for game data
    const [gameData, setGameData] = useState<GameData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Initialize voice commands (must be called unconditionally)
    useVoiceCommands({
        hasAppStoreLink: !!gameData?.apple_link,
        hasGooglePlayLink: !!gameData?.google_link
    });

    /**
     * Fetches game data from the API when component mounts or gameId changes
     */
    useEffect(() => {
        const fetchGameData = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await fetch(`/api/games/${gameId}`);

                if (!response.ok) {
                    const errorMessage = response.status === 404
                        ? 'Game not found'
                        : 'Failed to fetch game data';
                    setError(errorMessage);
                    return;
                }

                const data = await response.json();
                setGameData(data);
            } catch (err) {
                setError(String(err) || 'An error occurred');
                console.error('Error fetching game:', err);
            } finally {
                setLoading(false);
            }
        };

        if (gameId) {
            fetchGameData();
        }
    }, [gameId]);

    /**
     * Update page title based on state
     */
    useEffect(() => {
        if (gameData) {
            document.title = `${gameData.title} - Access Play`;
        } else if (loading) {
            document.title = 'Loading... - Access Play';
        } else if (error) {
            document.title = 'Error - Access Play';
        }
    }, [gameData, loading, error]);

    // Loading state
    if (loading) {
        return <Loading />;
    }

    // Error state
    if (error || !gameData) {
        return <Error message={error} />;
    }

    // Main content
    return (
        <main className={styles.main}>
            <div className={styles.container}>

                {isAdmin && (
                    <div className={styles.adminActions}>
                        <a
                            className={styles.editButton}
                            onClick={(e) => {
                                e.preventDefault();
                                router.push(`/admin/games/${gameId}/edit`);
                            }}
                            href={`/admin/games/${gameId}/edit`}
                            aria-label="Edit this game"
                        >
                            Edit Game
                        </a>
                    </div>
                )}
                <div className={styles.topSection}>

                    {/* Game Info Section */}
                    <GameInfo
                        title={gameData.title}
                        thumbnail={gameData.thumbnail}
                        developer={gameData.developer}
                        categories={gameData.categories}
                        appleLink={gameData.apple_link}
                        googleLink={gameData.google_link}
                        visionAccessible={gameData.vision_accessible}
                        hearingAccessible={gameData.hearing_accessible}
                        speechAccessible={gameData.speech_accessible}
                        motorAccessible={gameData.motor_accessible}
                        cognitiveAccessible={gameData.cognitive_accessible}
                    />

                    {/* Ratings Section */}
                    <Ratings
                        visionRating={gameData.vision_rating}
                        hearingRating={gameData.hearing_rating}
                        speechRating={gameData.speech_rating}
                        motorRating={gameData.motor_rating}
                        cognitiveRating={gameData.cognitive_rating}
                        overallRating={gameData.overall_rating}
                        visionReviewCount={gameData.vision_review_count}
                        hearingReviewCount={gameData.hearing_review_count}
                        speechReviewCount={gameData.speech_review_count}
                        motorReviewCount={gameData.motor_review_count}
                        cognitiveReviewCount={gameData.cognitive_review_count}
                        totalReviewCount={gameData.total_review_count}
                    />
                </div>

                {/* Description Section */}
                <Description
                    description={gameData.description}
                />

                {/* Accessibility Details section */}
                <TagsList
                    tags={gameData.tags}
                />

                {/* Rate and Review Button Section */}
                <div className={styles.rateReviewSection}>
                    <button
                        className={styles.rateReviewButton}
                        // https://stackoverflow.com/questions/68804901/using-onclick-to-router-push-fetch-data-and-update-page-in-next-js
                        onClick={() => router.push(`/games/${gameId}/review`)}
                        aria-label="Write a review for this game"
                    >
                        Rate and Review
                    </button>
                </div>

                {/* Reviews Section*/}
                <Reviews
                    gameId={gameId} />
            </div>
        </main>
    );
}