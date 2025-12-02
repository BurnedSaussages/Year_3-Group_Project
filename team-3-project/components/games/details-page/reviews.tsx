/**
 * Reviews Component
 *
 * Displays user reviews for a specific game.
 * Fetches reviews from the database and displays them.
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
// https://lucide.dev/icons/chevron-down
import { ThumbsUp, ChevronDown } from 'lucide-react';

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
    const [sortBy, setSortBy] = useState<'recent' | 'helpful' | 'vision_rating' | 'hearing_rating' | 'speech_rating' | 'motor_rating' | 'cognitive_rating'  >('recent');
    const [totalReviewCount, setTotalReviewCount] = useState(0); // Total reviews available
    const [loadingMore, setLoadingMore] = useState(false); // Loading state for "Load More"
    const [sortDropdownOpen, setSortDropdownOpen] = useState(false); // Dropdown open state

    // Ref to store review element references for focus management
    // https://stackoverflow.com/questions/66963289/useref-typescript-not-assignable-to-type-legacyrefhtmldivelement
    const reviewRefs = React.useRef<(HTMLDivElement | null)[]>([]);

    // Ref for the sort dropdown container to detect clicks outside
    const sortDropdownRef = React.useRef<HTMLDivElement>(null);

    // Number of reviews to load at a time
    const REVIEWS_PER_LOAD = 3;

    // Sort options with labels
    // https://stackoverflow.com/questions/66993264/what-does-the-as-const-mean-in-typescript-and-what-is-its-use-case
    const sortOptions = [
        { value: 'recent' as const, label: 'Most Recent' },
        { value: 'helpful' as const, label: 'Most Helpful' },
        { value: 'vision_rating' as const, label: 'Highest Vision Rating' },
        { value: 'hearing_rating' as const, label: 'Highest Hearing Rating' },
        { value: 'speech_rating' as const, label: 'Highest Speech Rating' },
        { value: 'motor_rating' as const, label: 'Highest Motor Rating' },
        { value: 'cognitive_rating' as const, label: 'Highest Cognitive Rating' },
    ];

    // Get current sort label
    const currentSortLabel = sortOptions.find(opt => opt.value === sortBy)?.label || 'Most Recent';

    /**
     * Close dropdown when clicking outside
     */
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            // https://developer.mozilla.org/en-US/docs/Web/API/Node/contains
            if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
                setSortDropdownOpen(false);
            }
        };

        // Add event listener when dropdown is open
        if (sortDropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        // Cleanup event listener
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [sortDropdownOpen]);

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
     * Fetches reviews from the API when component mounts or sort changes
     */
    useEffect(() => {
        const fetchReviews = async () => {
            try {
                setLoading(true);
                setError(null);

                // Fetch initial reviews with pagination
                // https://developer.mozilla.org/en-US/docs/Web/API/URL/search
                const response = await fetch(`/api/games/${gameId}/reviews?limit=${REVIEWS_PER_LOAD}&offset=0&sort=${sortBy}`);

                if (!response.ok) {
                    throw new Error('Failed to fetch reviews');
                }

                const data = await response.json();
                setReviews(data.reviews || []);
                setTotalReviewCount(data.total_count || 0);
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
    }, [gameId, sortBy]); // Re-fetch when gameId or sortBy changes

    /**
     * Loads more reviews when button is clicked
     * Fetches next batch from API
     * Focuses on the first newly loaded review for better accessibility
     */
    const loadMoreReviews = async () => {
        if (loadingMore) return; // Prevent multiple simultaneous requests

        try {
            setLoadingMore(true);
            const previousCount = reviews.length;

            // Fetch next batch of reviews
            const response = await fetch(`/api/games/${gameId}/reviews?limit=${REVIEWS_PER_LOAD}&offset=${reviews.length}&sort=${sortBy}`);

            if (!response.ok) {
                throw new Error('Failed to load more reviews');
            }

            const data = await response.json();

            // Append new reviews to existing ones
            // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax
            setReviews(prev => [...prev, ...(data.reviews || [])]);

            // Focus on the first newly loaded review after state updates
            // https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout
            setTimeout(() => {
                if (reviewRefs.current[previousCount]) {
                    reviewRefs.current[previousCount]?.focus();
                }
            }, 100);
        } catch (err) {
            console.error('Error loading more reviews:', err);
            alert('Failed to load more reviews. Please try again.');
        } finally {
            setLoadingMore(false);
        }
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
    if (totalReviewCount === 0 && !loading) {
        return <ReviewsEmpty />;
    }

    // Display reviews (already sorted and paginated from API)
    return (
        <section
            id="reviews-section"
            className={styles.bottomSection}
            aria-label={`There are ${totalReviewCount} reviews.`}
            tabIndex={0}>

            <div className={styles.reviewsHeader}>
                <h2 className={styles.sectionTitle}>Reviews ({totalReviewCount})</h2>

                {/* Sort dropdown */}
                <div className={styles.sortContainer} ref={sortDropdownRef}>
                    <button
                        className={styles.sortButton}
                        onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                        // https://www.geeksforgeeks.org/reactjs/react-onblur-event/
                        onBlur={(e) => {
                            // Close dropdown if focus leaves the entire dropdown container
                            // Check if the new focused element is outside the dropdown container
                            // https://www.w3schools.com/jsref/event_focus_relatedtarget.asp
                            if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.relatedTarget as Node)) {
                                setSortDropdownOpen(false);
                            }
                        }}
                        aria-label="Sort reviews by"
                        aria-expanded={sortDropdownOpen}
                    >
                        {currentSortLabel}
                        <ChevronDown size={16} />
                    </button>

                    {sortDropdownOpen && (
                        <div className={styles.sortDropdown}>
                            {sortOptions.map((option) => (
                                <div
                                    key={option.value}
                                    className={`${styles.sortOption} ${sortBy === option.value ? styles.sortSelected : ''}`}
                                    onClick={() => {
                                        setSortBy(option.value);
                                        setSortDropdownOpen(false);
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            setSortBy(option.value);
                                            setSortDropdownOpen(false);
                                        }
                                    }}
                                    onBlur={(e) => {
                                        // Close dropdown if focus leaves the entire dropdown container
                                        if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.relatedTarget as Node)) {
                                            setSortDropdownOpen(false);
                                        }
                                    }}
                                    tabIndex={0}
                                    role="option"
                                    aria-selected={sortBy === option.value}
                                >
                                    {option.label}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <div className={styles.sectionContent}>
                { reviews.map((review, index) => (
                    <div
                        key={review.review_id}
                        ref={(el) => {
                            reviewRefs.current[index] = el;
                        }}
                        className={styles.reviewItem}
                        data-review-item="true"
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
                                data-report-button="true"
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
                                // https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/Use_data_attributes
                                data-view-rating-button="true"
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
                                data-helpful-button="true"
                                aria-label={`Like this review. ${review.helpful_count} ${review.helpful_count === 1 ? 'person' : 'people'} found this review helpful.`}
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
                                data-reply-button="true"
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
                                data-rating-details="true"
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
                                    data-view-replies-button="true"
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
                                                 data-reply-item="true"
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

                                                {/* Reply helpful button */}
                                                <div className={styles.replyActions}>
                                                    <button
                                                        onClick={() => {
                                                            // TODO: Implement helpful functionality when user authentication is ready
                                                            alert('Reply like functionality coming soon. Need logged-in user to like replies.');
                                                        }}
                                                        className={styles.helpfulButton}
                                                        data-reply-helpful-button="true"
                                                        aria-label={`Like this reply. ${reply.likes || 0} ${(reply.likes || 0) === 1 ? 'person' : 'people'} found this reply helpful.`}
                                                    >
                                                        <ThumbsUp size={16} /> Helpful ({reply.likes || 0})
                                                    </button>
                                                </div>

                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}

                    </div>
                ))}

                {/* Load More button - shows if there are more reviews to display */}
                {reviews.length < totalReviewCount && (
                    <button
                        onClick={loadMoreReviews}
                        className={styles.loadMoreButton}
                        data-load-more-button="true"
                        aria-label={`Load more reviews.`}
                    >
                        {loadingMore ? 'Loading...' : 'Load More Reviews'}
                    </button>
                )}

            </div>
        </section>
    );
}