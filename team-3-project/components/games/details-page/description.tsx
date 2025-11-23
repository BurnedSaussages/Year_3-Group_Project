/**
 * Description Component
 *
 * Displays the game's full description.
 *
 */

import React from 'react';
import styles from '@/styles/game-details.module.css';

/**
 * Props for the Description component
 */
interface DescriptionProps {
    description: string;
}

/**
 *
 * @param description - The game's description text
 * @returns Description section with the game's full description
 */
export default function Description({ description }: DescriptionProps) {
    return (
        <section
            id="description-section"
            className={styles.bottomSection}
            aria-label={`Description: ${description}`}
            tabIndex={0}
        >
            <h2 id="description-title" className={styles.sectionTitle}>
                Description
            </h2>
            <p className={styles.sectionContent}>
                {description}
            </p>
        </section>
    );
}