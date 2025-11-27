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
// https://lucide.dev/icons/thumbs-up
import { ThumbsUp } from 'lucide-react';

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
    reply_count?: number;
    replies?: Reply[];
}

/**
 * Interface for reply data
 */
interface Reply {
    review_reply_id: number;
    review_id: number;
    user_id: number;
    username: string;
    profile_picture: string;
    review_text: string;
    created_at: string;
    likes: number;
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
    const [expandedReplies, setExpandedReplies] = useState<Set<number>>(new Set());
    const [displayCount, setDisplayCount] = useState(3); // Show 3 reviews initially
    const [sortBy, setSortBy] = useState<'recent' | 'helpful' | 'vision_rating' | 'hearing_rating' | 'speech_rating' | 'motor_rating' | 'cognitive_rating'  >('recent');

    // Ref to store review element references for focus management
    // https://stackoverflow.com/questions/66963289/useref-typescript-not-assignable-to-type-legacyrefhtmldivelement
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
     * Toggles the expanded state of replies and fetches them if not already loaded
     */
    const toggleRepliesExpansion = async (reviewId: number) => {
        // Check if already expanded - if so, just collapse
        if (expandedReplies.has(reviewId)) {
            setExpandedReplies(prev => {
                const newSet = new Set(prev);
                newSet.delete(reviewId);
                return newSet;
            });
            return;
        }

        // Expand and fetch replies if not already loaded
        setExpandedReplies(prev => new Set(prev).add(reviewId));

        // Check if replies are already fetched for this review
        const review = reviews.find(r => r.review_id === reviewId);
        if (review?.replies) {
            return; // Already have replies, just expanded them
        }

        // Fetch replies from API
        try {
            const response = await fetch(`/api/games/${gameId}/reviews/${reviewId}/replies`);
            if (!response.ok) {
                throw new Error('Failed to fetch replies');
            }
            const data = await response.json();

            // Update the review with fetched replies
            setReviews(prevReviews => prevReviews.map(r =>
                r.review_id === reviewId
                    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax
                    ? { ...r, replies: data.replies || [] }
                    : r
            ));
        } catch (err) {
            console.error('Error fetching replies:', err);
            alert('Failed to load replies. Please try again.');
        }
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

    /**
     * Get sorted reviews based on current sort option
     */
    const getSortedReviews = () => {
        // Copy the array so that the original state stays unchanged, sorts without side effects
        // https://www.geeksforgeeks.org/javascript/copy-array-items-into-another-array-in-javascript/
        const reviewsCopy = [...reviews];

        if (sortBy === 'helpful') {
            // Sort by helpful_count (most helpful first)
            // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
            return reviewsCopy.sort((a, b) => b.helpful_count - a.helpful_count);
        }

        if (sortBy === 'vision_rating') {
            // Sort by vision rating (highest first, nulls last)
            return reviewsCopy.sort((a, b) => {
                // if a is null: put a after b (push to end)
                if (a.vision_rating === null) return 1;
                // if b is null: put a before b (a has rating, keep it up front)
                if (b.vision_rating === null) return -1;
                // Both a and b have ratings: sort descending
                return b.vision_rating - a.vision_rating;
            });
        }

        if (sortBy === 'hearing_rating') {
            // Sort by hearing rating (highest first, nulls last)
            return reviewsCopy.sort((a, b) => {
                if (a.hearing_rating === null) return 1;
                if (b.hearing_rating === null) return -1;
                return b.hearing_rating - a.hearing_rating;
            });
        }

        if (sortBy === 'speech_rating') {
            // Sort by speech rating (highest first, nulls last)
            return reviewsCopy.sort((a, b) => {
                if (a.speech_rating === null) return 1;
                if (b.speech_rating === null) return -1;
                return b.speech_rating - a.speech_rating;
            });
        }

        if (sortBy === 'motor_rating') {
            // Sort by motor rating (highest first, nulls last)
            return reviewsCopy.sort((a, b) => {
                if (a.motor_rating === null) return 1;
                if (b.motor_rating === null) return -1;
                return b.motor_rating - a.motor_rating;
            });
        }

        if (sortBy === 'cognitive_rating') {
            // Sort by cognitive rating (highest first, nulls last)
            return reviewsCopy.sort((a, b) => {
                if (a.cognitive_rating === null) return 1;
                if (b.cognitive_rating === null) return -1;
                return b.cognitive_rating - a.cognitive_rating;
            });
        }

        // Default: Most recent (already sorted from API by date_created DESC)
        return reviewsCopy;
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
    const sortedReviews = getSortedReviews();

    return (
        <section
            className={styles.bottomSection}
            aria-label={`There are ${reviews.length} reviews.`}
            tabIndex={0}>

            <div className={styles.reviewsHeader}>
                <h2 className={styles.sectionTitle}>Reviews ({reviews.length})</h2>

                {/* Sort dropdown */}
                <div className={styles.sortContainer}>
                    <select
                        id="sort-reviews"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'recent' | 'helpful' | 'vision_rating' | 'hearing_rating' | 'speech_rating' | 'motor_rating' | 'cognitive_rating')}
                        className={styles.sortDropdown}
                        aria-label="Sort reviews by"
                    >
                        <option value="recent">Most Recent</option>
                        <option value="helpful">Most Helpful</option>
                        <option value="vision_rating">Vision Rating</option>
                        <option value="hearing_rating">Hearing Rating</option>
                        <option value="speech_rating">Speech Rating</option>
                        <option value="motor_rating">Motor Rating</option>
                        <option value="cognitive_rating">Cognitive Rating</option>
                    </select>
                </div>
            </div>
            <div className={styles.sectionContent}>
                {sortedReviews.slice(0, displayCount).map((review, index) => (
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
                                    sizes="(max-width: 768px) 36px, 40px"
                                    className={styles.profilePicture}
                                />
                            </div>

                            {/* Username and Date */}
                            <div className={styles.reviewMeta}>
                                <div className={styles.reviewUsername}>
                                    {review.username}
                                </div>
                                <div className={styles.reviewDate}>
                                    {formatRelativeTime(review.created_at)}
                                </div>
                            </div>

                            {/* Report Review button */}
                            <button
                                onClick={() => {
                                    // TODO: Implement report functionality when user authentication is ready
                                    alert('Report functionality coming soon. Need logged-in users to report reviews.');
                                }}
                                className={styles.reportButton}
                                aria-label={`Report ${review.username}'s review`}
                            >
                                Report
                            </button>

                        </div>

                        {/* Review text */}
                        <p className={styles.reviewText}>
                            {review.review_text}
                        </p>

                        <div className={styles.reviewActions}>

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

                            {/* Helpful button */}
                            <button
                                onClick={() => {
                                    // TODO: Implement helpful functionality when user authentication is ready
                                    alert('Click helpful button functionality coming soon. Need logged-in user to like reviews.');
                                }}
                                className={styles.helpfulButton}
                                aria-label={`${review.helpful_count} ${review.helpful_count === 1 ? 'person' : 'people'} found this review helpful. Click to like this review.`}
                            >
                                <ThumbsUp size={16} /> Helpful ({review.helpful_count})
                            </button>

                            {/* Reply button */}
                            <button
                                onClick={() => {
                                    // TODO: Implement reply functionality when user authentication is ready
                                    alert('Reply functionality coming soon. Need logged-in user to reply.');
                                }}
                                className={styles.replyButton}
                                aria-label={`Reply to ${review.username}'s review`}
                            >
                                Reply
                            </button>
                        </div>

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

                        {/* View Replies button - only show if there are replies */}
                        {review.reply_count != null && review.reply_count > 0 && (
                            <>
                                <button
                                    onClick={() => toggleRepliesExpansion(review.review_id)}
                                    className={styles.viewRepliesButton}
                                    aria-label={`${expandedReplies.has(review.review_id) ? 'Hide' : 'View'} ${review.reply_count} ${review.reply_count === 1 ? 'reply' : 'replies'}`}
                                    aria-expanded={expandedReplies.has(review.review_id)}
                                >
                                    {expandedReplies.has(review.review_id) ? '▲' : '▼'} {review.reply_count} {review.reply_count === 1 ? 'reply' : 'replies'}
                                </button>

                                {/* Display replies when expanded */}
                                {expandedReplies.has(review.review_id) && review.replies && (
                                    <div className={styles.repliesContainer}>
                                        {review.replies.map((reply) => (
                                            <div key={reply.review_reply_id}
                                                 className={styles.replyItem}
                                                 aria-label={`Reply by ${reply.username}, posted ${formatRelativeTime(reply.created_at)}. ${reply.review_text}`}
                                                 tabIndex={0}
                                            >
                                                {/* Reply header */}
                                                <div className={styles.replyHeader}>
                                                    <div className={styles.profilePictureContainer}>
                                                        <Image
                                                            src={reply.profile_picture}
                                                            alt={`${reply.username}'s profile picture`}
                                                            fill
                                                            sizes="(max-width: 768px) 36px, 40px"
                                                            className={styles.profilePicture}
                                                        />
                                                    </div>
                                                    <div className={styles.reviewMeta}>
                                                        <div className={styles.reviewUsername}>
                                                            {reply.username}
                                                        </div>
                                                        <div className={styles.reviewDate}>
                                                            {formatRelativeTime(reply.created_at)}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Reply text */}
                                                <p className={styles.replyText}>
                                                    {reply.review_text}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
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