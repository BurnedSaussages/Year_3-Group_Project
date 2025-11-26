/**
 * Review Star Rating Component
 *
 * Displays a star rating visualization for individual review accessibility ratings
 * Uses the existing Star component from the games module
 */

import React from 'react';
import { fillStar } from '@/components/games/starRating';
import styles from '@/styles/game-reviews.module.css';
import StarIcon from "@/components/icons/starIcon";

interface ReviewStarRatingProps {
    rating: number | null;
    accessibility: string;
}

/**
 *
 * @param rating - Rating value (0-5) or null if no rating
 * @param accessibility - Accessibility category for the rating (e.g., "Vision", "Hearing")
 */
export default function ReviewStarRating({ rating, accessibility }: ReviewStarRatingProps) {
    /**
     * Renders star icons based on rating value
     */
    const renderStars = () => {
        if (rating === null) {
            return <span className={styles.noRating}>No rating</span>;
        }

        return (
            <div
                className={styles.stars}
                aria-label={`${rating.toFixed(1)} out of 5 stars`}>
                <StarIcon filled={fillStar(rating, 1)}/>
                <StarIcon filled={fillStar(rating, 2)}/>
                <StarIcon filled={fillStar(rating, 3)}/>
                <StarIcon filled={fillStar(rating, 4)}/>
                <StarIcon filled={fillStar(rating, 5)}/>
                <span className={styles.ratingValue} aria-hidden="true">{rating.toFixed(1)}</span>
            </div>
        );
    };

    return (
        <div
            className={styles.ratingRow}
            aria-hidden="true"
        >
            <span className={styles.ratingAccessibility}>{accessibility}:</span>
            {renderStars()}
        </div>
    );
}