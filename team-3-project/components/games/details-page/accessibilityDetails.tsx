/**
 * Accessibility Details Component
 *
 * Displays accessibility-related tags for a game in a simple bullet list.
 */

import React from 'react';
import styles from '@/styles/game-details.module.css';

interface AccessibilityDetailsProps {
    tags: string[];
}

/**
 * AccessibilityDetails Component
 *
 * @param tags - Array of tag names associated with the game
 * @returns Accessibility details section with tags displayed as a simple bullet list
 */
export default function AccessibilityDetails({ tags }: AccessibilityDetailsProps) {
    const tagsText = tags.length > 0 ? tags.join(', ') : 'none available';

    return (
        <section
            id="accessibility-details-section"
            className={styles.bottomSection}
            aria-label={`Accessibility Details: ${tagsText}`}
            tabIndex={0}
        >
            <h2 id="accessibility-details-title" className={styles.sectionTitle}>
                Accessibility Details
            </h2>
            {tags.length > 0 ? (
                <ul className={styles.tagsList}>
                    {tags.map((tag, index) => (
                        <li key={index}>{tag}</li>
                    ))}
                </ul>
            ) : (
                <p className={styles.sectionContent}>
                    No accessibility details available for this game.
                </p>
            )}
        </section>
    );
}