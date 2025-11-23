/**
 * Reviews Component
 *
 * Displays user reviews for a specific game.
 * Fetches reviews from the database and displays them in a simple list.
 *
 * @param gameId - The ID of the game to display reviews for
 */

'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import styles from '@/styles/game-reviews.module.css';
import { formatRelativeTime } from '@/app/utils/dateUtils';
import { ReviewsLoading, ReviewsError, ReviewsEmpty } from '@/components/games/details-page/reviewsStates';

/**
 * Interface for individual review data
 */
interface Review {
    review_id: number;
    user_id: number;
    username: string;
    profile_picture: string;
    review_text: string;
    created_at: string;
    vision_rating: number | null;
    hearing_rating: number | null;
    speech_rating: number | null;
    motor_rating: number | null;
    cognitive_rating: number | null;
    helpful_count: number;
}

/**
 * Props for the Reviews component
 */
interface ReviewsProps {
    gameId: string;
}

/**
 * Reviews Component
 *
 * Fetches and displays all reviews for a game
 */
export default function Reviews({ gameId }: ReviewsProps) {
    // State for reviews data
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    /**
     * Fetches reviews from the API when component mounts
     */
    useEffect(() => {
        const fetchReviews = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await fetch(`/api/games/${gameId}/reviews`);

                if (!response.ok) {
                    throw new Error('Failed to fetch reviews');
                }

                const data = await response.json();
                setReviews(data.reviews || []);
            } catch (err) {
                setError(String(err) || 'An error occurred while fetching reviews');
                console.error('Error fetching reviews:', err);
            } finally {
                setLoading(false);
            }
        };

        if (gameId) {
            fetchReviews();
        }
    }, [gameId]);

    // Loading state
    if (loading) {
        return <ReviewsLoading />;
    }

    // Error state
    if (error) {
        return <ReviewsError error={error} />;
    }

    // Empty state
    if (reviews.length === 0) {
        return <ReviewsEmpty />;
    }

    // Display reviews
    return (
        <div className={styles.bottomSection}>
            <h2 className={styles.sectionTitle}>Reviews ({reviews.length})</h2>
            <div className={styles.sectionContent}>
                {reviews.map((review) => (
                    <div key={review.review_id} className={styles.reviewItem}>
                        {/* User info */}
                        <div className={styles.reviewHeader}>
                            <div className={styles.profilePictureContainer}>
                                <Image
                                    src={review.profile_picture}
                                    alt={`${review.username}'s profile picture`}
                                    fill
                                    className={styles.profilePicture}
                                />
                            </div>
                            <div className={styles.reviewMeta}>
                                <div className={styles.reviewUsername}>
                                    {review.username}
                                </div>
                                <div className={styles.reviewDate}>
                                    {formatRelativeTime(review.created_at)}
                                </div>
                            </div>
                        </div>

                        {/* Review text */}
                        <p className={styles.reviewText}>
                            {review.review_text}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
}