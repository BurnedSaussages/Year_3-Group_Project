/**
 * Ratings Component
 *
 * Displays user ratings for the game including overall rating and accessibility-specific ratings.
 * Positioned on the right side of the top section on the game details page.
 */

import React from 'react';
import styles from '@/styles/game-details.module.css';

/**
 * Props for the Ratings component
 */
interface RatingsProps {
    // TODO: Add rating props when implementing ratings functionality
    // overallRating?: number;
    // reviewCount?: number;
    // visionRating?: number;
    // hearingRating?: number;
    // etc.
}

/**
 * Renders a card displaying the game's user ratings
 *
 * Currently displays placeholder content. Will be updated to show:
 * - Overall accessibility rating with star display
 * - Individual accessibility category ratings (Vision, Hearing, Speech, Motor, Cognitive)
 * - Number of reviews per category
 *
 * @returns a card with user rating information
 *
 * @example
 * <Ratings />
 */
const Ratings: React.FC<RatingsProps> = () => {
    return (
        <div className={styles.ratingsCard}>
            <h2 className={styles.sectionTitle}>User Rating</h2>
            <p>Ratings will go here</p>
            {/* TODO: Implement star ratings display */}
            {/* TODO: Implement accessibility category ratings */}
        </div>
    );
};

export default Ratings;