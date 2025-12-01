/**
 * Ratings Component
 *
 * Displays user ratings for the game including overall rating and accessibility-specific ratings.
 *
 */

import React from 'react';
import StarRating from '@/components/games/starRating';
import styles from '@/styles/game-details.module.css';

/**
 * Props for the Ratings component
 */
interface RatingsProps {
    visionRating: number | null;
    hearingRating: number | null;
    speechRating: number | null;
    motorRating: number | null;
    cognitiveRating: number | null;
    overallRating: number | null;
    visionReviewCount: number;
    hearingReviewCount: number;
    speechReviewCount: number;
    motorReviewCount: number;
    cognitiveReviewCount: number;
    totalReviewCount: number;
}

/**
 * Renders a card displaying the game's user ratings
 *
 * @returns a card with user rating information
 */
const Ratings: React.FC<RatingsProps> = ({
                                             visionRating,
                                             hearingRating,
                                             speechRating,
                                             motorRating,
                                             cognitiveRating,
                                             overallRating,
                                             visionReviewCount,
                                             hearingReviewCount,
                                             speechReviewCount,
                                             motorReviewCount,
                                             cognitiveReviewCount,
                                             totalReviewCount
                                         }) => {
    // Use the overall rating from the database, or calculate if not provided
    const displayOverallRating = Number(overallRating) || 0;

    // Format individual rating for screen reader
    const formatRating = (rating: number | null, category: string) => {
        return rating !== null ? `${category}: ${Number(rating).toFixed(1)}` : `${category}: no rating`;
    };

    // Average and individual ratings for aria label
    const ratingsLabel = `User Rating. Average rating: ${displayOverallRating.toFixed(1)} out of 5 stars, based on ${totalReviewCount} reviews. Individual ratings: ${formatRating(visionRating, 'Vision')}, ${formatRating(hearingRating, 'Hearing')}, ${formatRating(speechRating, 'Speech')}, ${formatRating(motorRating, 'Motor')}, ${formatRating(cognitiveRating, 'Cognitive')}`;

    return (
        <section
            id="ratings-section"
            className={styles.ratingsCard}
            aria-label={ratingsLabel}
            tabIndex={0}
        >
            <h2 id="ratings-title" className={styles.sectionTitle}>User Rating</h2>

            <div className={styles.ratingsContent}>
                {/* Overall Rating - Left Side */}
                <div className={styles.overallRating}>
                    <div className={styles.overallStars}>
                        <StarRating rating={displayOverallRating} reviews={0} />
                    </div>
                    <div className={styles.overallScore}>{displayOverallRating.toFixed(1)}</div>
                    <div className={styles.overallReviews}>({totalReviewCount} reviews)</div>
                </div>

                {/* Category Ratings - Right Side */}
                <div className={styles.categoryRatings}>
                    {/* Vision Rating */}
                    <div className={styles.categoryRating}>
                        <span className={styles.categoryLabel}>Vision</span>
                        <div className={styles.categoryStars}>
                            <StarRating rating={Number(visionRating) || 0} reviews={0} />
                        </div>
                        <span className={styles.categoryScore}>{visionRating !== null ? Number(visionRating).toFixed(1) : '-'}</span>
                        <span className={styles.categoryReviews}>({visionReviewCount} reviews)</span>
                    </div>

                    {/* Hearing Rating */}
                    <div className={styles.categoryRating}>
                        <span className={styles.categoryLabel}>Hearing</span>
                        <div className={styles.categoryStars}>
                            <StarRating rating={Number(hearingRating) || 0} reviews={0} />
                        </div>
                        <span className={styles.categoryScore}>{hearingRating !== null ? Number(hearingRating).toFixed(1) : '-'}</span>
                        <span className={styles.categoryReviews}>({hearingReviewCount} reviews)</span>
                    </div>

                    {/* Speech Rating */}
                    <div className={styles.categoryRating}>
                        <span className={styles.categoryLabel}>Speech</span>
                        <div className={styles.categoryStars}>
                            <StarRating rating={Number(speechRating) || 0} reviews={0} />
                        </div>
                        <span className={styles.categoryScore}>{speechRating !== null ? Number(speechRating).toFixed(1) : '-'}</span>
                        <span className={styles.categoryReviews}>({speechReviewCount} reviews)</span>
                    </div>

                    {/* Motor Rating */}
                    <div className={styles.categoryRating}>
                        <span className={styles.categoryLabel}>Motor</span>
                        <div className={styles.categoryStars}>
                            <StarRating rating={Number(motorRating) || 0} reviews={0} />
                        </div>
                        <span className={styles.categoryScore}>{motorRating !== null ? Number(motorRating).toFixed(1) : '-'}</span>
                        <span className={styles.categoryReviews}>({motorReviewCount} reviews)</span>
                    </div>

                    {/* Cognitive Rating */}
                    <div className={styles.categoryRating}>
                        <span className={styles.categoryLabel}>Cognitive</span>
                        <div className={styles.categoryStars}>
                            <StarRating rating={Number(cognitiveRating) || 0} reviews={0} />
                        </div>
                        <span className={styles.categoryScore}>{cognitiveRating !== null ? Number(cognitiveRating).toFixed(1) : '-'}</span>
                        <span className={styles.categoryReviews}>({cognitiveReviewCount} reviews)</span>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Ratings;