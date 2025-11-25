/**
 * Reviews Component
 *
 * Displays user reviews for a specific game.
 * Fetches reviews from the database and displays them in a simple list.
 *
 */

'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import styles from '@/styles/game-reviews.module.css';
import { formatRelativeTime } from '@/app/lib/utils/formatDate';
import { ReviewsLoading, ReviewsError, ReviewsEmpty } from '@/components/games/details-page/reviewsStates';
import ReviewStarRating from '@/components/games/details-page/reviewStarRating';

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
 *
 * @param gameId - The ID of the game to display reviews for
 */
export default function Reviews({ gameId }: ReviewsProps) {
    // State for reviews data
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [expandedRating, setExpandedRating] = useState<Set<number>>(new Set());
    const [displayCount, setDisplayCount] = useState(3); // Show 3 reviews initially

    // Ref to store review element references for focus management
    const reviewRefs = React.useRef<(HTMLDivElement | null)[]>([]);

    // Number of reviews to load at a time
    const REVIEWS_PER_LOAD = 3;

    /**
     * Toggles the expanded state of a review's rating section
     * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set
     */
    const toggleRatingExpansion = (reviewId: number) => {
        setExpandedRating(prev => {
            const newSet = new Set(prev);
            if (newSet.has(reviewId)) {
                newSet.delete(reviewId);
            } else {
                newSet.add(reviewId);
            }
            return newSet;
        });
    };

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

    /**
     * Loads more reviews when button is clicked
     */
    const loadMoreReviews = () => {
        const previousCount = displayCount;
        setDisplayCount(prev => Math.min(prev + REVIEWS_PER_LOAD, reviews.length));

        // Focus on the first newly loaded review after state updates
        // https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout
        setTimeout(() => {
            if (reviewRefs.current[previousCount]) {
                reviewRefs.current[previousCount]?.focus();
            }
        }, 0);
    };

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
        <section
            className={styles.bottomSection}
            aria-label={`There are ${reviews.length} reviews.`}
            tabIndex={0}>

            <h2 className={styles.sectionTitle}>Reviews ({reviews.length})</h2>
            <div className={styles.sectionContent}>
                {reviews.slice(0, displayCount).map((review, index) => (
                    <div
                        key={review.review_id}
                        ref={(el) => {
                            reviewRefs.current[index] = el;
                        }}
                        className={styles.reviewItem}
                        aria-label={`Review by ${review.username}, posted ${formatRelativeTime(review.created_at)}. ${review.review_text}`}
                        tabIndex={0}
                    >

                        {/* User info */}
                        <div className={styles.reviewHeader}>

                            {/* Profile picture */}
                            <div className={styles.profilePictureContainer}>
                                <Image
                                    src={review.profile_picture}
                                    alt={`${review.username}'s profile picture`}
                                    fill
                                    className={styles.profilePicture}
                                />
                            </div>

                            {/* Username */}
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

                        {/* View Rating button */}
                        <button
                            onClick={() => toggleRatingExpansion(review.review_id)}
                            className={styles.viewRatingButton}
                            // https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded
                            aria-expanded={expandedRating.has(review.review_id)}
                            aria-controls={`rating-${review.review_id}`}
                        >
                            {expandedRating.has(review.review_id) ? 'Hide Rating ˄' : 'View Rating ˅'}
                        </button>

                        {/* Expandable rating */}
                        {expandedRating.has(review.review_id) && (
                            <div
                                id={`rating-${review.review_id}`}
                                className={styles.ratingDetails}
                                aria-label={`Accessibility ratings. Vision ${review.vision_rating !== null ? `${review.vision_rating.toFixed(1)} out of 5 stars` : 'no rating'}, Hearing ${review.hearing_rating !== null ? `${review.hearing_rating.toFixed(1)} out of 5 stars` : 'no rating'}, Speech ${review.speech_rating !== null ? `${review.speech_rating.toFixed(1)} out of 5 stars` : 'no rating'}, Motor ${review.motor_rating !== null ? `${review.motor_rating.toFixed(1)} out of 5 stars` : 'no rating'}, Cognitive ${review.cognitive_rating !== null ? `${review.cognitive_rating.toFixed(1)} out of 5 stars` : 'no rating'}`}
                                tabIndex={0}
                            >
                                <ReviewStarRating rating={review.vision_rating} accessibility="Vision" />
                                <ReviewStarRating rating={review.hearing_rating} accessibility="Hearing" />
                                <ReviewStarRating rating={review.speech_rating} accessibility="Speech" />
                                <ReviewStarRating rating={review.motor_rating} accessibility="Motor" />
                                <ReviewStarRating rating={review.cognitive_rating} accessibility="Cognitive" />
                            </div>
                        )}

                    </div>
                ))}

                {/* Load More button - shows if there are more reviews to display */}
                {displayCount < reviews.length && (
                    <button
                        onClick={loadMoreReviews}
                        className={styles.loadMoreButton}
                        aria-label={`Load more reviews.`}
                    >
                        Load More Reviews
                    </button>
                )}

            </div>
        </section>
    );
}