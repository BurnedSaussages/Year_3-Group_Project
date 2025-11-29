/**
 * Reviews State Components
 *
 * Displays various states for the Reviews section:
 * - Loading state
 * - Error state
 * - Empty state (no reviews)
 */

import React from 'react';
import styles from '@/styles/game-reviews.module.css';

/**
 * Loading State Component
 * Displayed while reviews are being fetched from the API
 */
export function ReviewsLoading() {
    return (
        <div className={styles.bottomSection}>
            <h2 className={styles.sectionTitle}>Reviews</h2>
            <div className={styles.sectionContent}>
                <p>Loading reviews...</p>
            </div>
        </div>
    );
}

/**
 * Error State Component
 * Displayed when there's an error fetching reviews
 *
 * @param error - Error message to display
 */
interface ReviewsErrorProps {
    error: string;
}

export function ReviewsError({ error }: ReviewsErrorProps) {
    return (
        <div className={styles.bottomSection}>
            <h2 className={styles.sectionTitle}>Reviews</h2>
            <div className={styles.sectionContent}>
                <p style={{ color: 'var(--like)' }}>{error}</p>
            </div>
        </div>
    );
}

/**
 * Empty State Component
 * Displayed when there are no reviews for the game
 */
export function ReviewsEmpty() {
    return (
        <div className={styles.bottomSection}>
            <h2 className={styles.sectionTitle}>Reviews</h2>
            <div className={styles.sectionContent}>
                <p>No reviews yet. Be the first to review this game!</p>
            </div>
        </div>
    );
}