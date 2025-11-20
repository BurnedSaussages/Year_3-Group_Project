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
 * @returns a section with the game description
 *
 * @example
 * <Description
 *   description="Experience a revolutionary audio game that takes you on an epic journey..."
 * />
 */
const Description: React.FC<DescriptionProps> = ({ description }) => {
    return (
        <div className={styles.bottomSection}>
            <h2 className={styles.sectionTitle}>Description</h2>
            <div className={styles.sectionContent}>
                <p>{description}</p>
            </div>
        </div>
    );
};

export default Description;