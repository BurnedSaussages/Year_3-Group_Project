/**
 * Game Details Content Component
 *
 * Client-side component that handles voice commands and renders game details.
 */

'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import styles from '@/styles/game-details.module.css';
import GameInfo from '@/components/games/details-page/gameInfo';
import Ratings from '@/components/games/details-page/ratings';
import Description from '@/components/games/details-page/description';
import TagsList from '@/components/games/details-page/tagsList';
import Reviews from '@/components/games/details-page/reviews';
import { useVoiceCommands } from '@/components/games/details-page/useVoiceCommands';
import { GameDetailsWithRatings } from '@/app/lib/definitions';

/**
 * Props for the GameDetailsContent component
 *
 * @property {GameDetailsWithRatings} gameData - Complete game data including ratings and review counts
 * @property {string} gameId - Game's unique ID
 */
interface GameDetailsContentProps {
    gameData: GameDetailsWithRatings;
    gameId: string;
}

export default function GameDetailsContent({ gameData, gameId }: GameDetailsContentProps) {
    /** Next.js router for programmatic navigation */
    const router = useRouter();
    /** Current URL pathname */
    const pathname = usePathname();
    /** True if viewing from admin route (enables Edit button) */
    const isAdmin = pathname?.startsWith('/admin') || false;

    // Initialize voice commands
    useVoiceCommands({
        hasAppStoreLink: !!gameData.apple_link,
        hasGooglePlayLink: !!gameData.google_link
    });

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

                <Description description={gameData.description} />
                <TagsList tags={gameData.tags} />

                <div className={styles.rateReviewSection}>
                    <button
                        className={styles.rateReviewButton}
                        onClick={() => router.push(`/games/${gameId}/review`)}
                        aria-label="Write a review for this game"
                    >
                        Rate and Review
                    </button>
                </div>

                <Reviews gameId={gameId} />
            </div>
        </main>
    );
}