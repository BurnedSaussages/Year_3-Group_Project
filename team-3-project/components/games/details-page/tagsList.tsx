/**
 * Tags List Component
 *
 * Displays tags for a game in a simple bullet list.
 */

import React from 'react';
import styles from '@/styles/game-details.module.css';

interface TagsListProps {
    tags: string[];
}

/**
 * Tags List Component
 *
 * @param tags - Array of tag names associated with the game
 * @returns Accessibility details section with tags displayed as a simple bullet list
 */
export default function TagsList({ tags }: TagsListProps) {
    const tagsText = tags.length > 0 ? tags.join(', ') : 'none available';

    return (
        <section
            id="tags-list-section"
            className={styles.bottomSection}
            aria-label={`Tags List: ${tagsText}`}
            tabIndex={0}
        >
            <h2 id="tags-list-title" className={styles.sectionTitle}>
                Tags List
            </h2>
            {tags.length > 0 ? (
                <ul className={styles.tagsList}>
                    {tags.map((tag, index) => (
                        <li key={index}>{tag}</li>
                    ))}
                </ul>
            ) : (
                <p className={styles.sectionContent}>
                    No tags available for this game.
                </p>
            )}
        </section>
    );
}