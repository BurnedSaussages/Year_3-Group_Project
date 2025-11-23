/**
 * Game Info Component
 *
 * Displays the main game information including thumbnail image, title, metadata, and accessibility badges.
 *
 */

import React from 'react';
import NextImage from 'next/image';
import AccessibilityBadges from './accessibilityBadges';
import styles from '@/styles/game-details.module.css';

/**
 * Props for the GameInfo component
 */
interface GameInfoProps {
    title: string;
    thumbnail: string;
    developer: string;
    categories: string | null;
    appleLink: string | null;
    googleLink: string | null;
    visionAccessible: boolean;
    hearingAccessible: boolean;
    speechAccessible: boolean;
    motorAccessible: boolean;
    cognitiveAccessible: boolean;
    isAdmin: boolean;
    id: string;
}

/**
 * Renders a card containing the game's primary information
 *
 * @returns a card with game thumbnail on the left and game info on the right
 *
 * @example
 * <GameInfo
 *   title="A Blind Legend"
 *   thumbnail="A Blind Legend.png"
 *   developer="Dowino"
 *   categories="Action, Adventure"
 *   appleLink="https://apps.apple.com/..."
 *   googleLink="https://play.google.com/..."
 *   visionAccessible={true}
 *   hearingAccessible={false}
 *   speechAccessible={true}
 *   motorAccessible={true}
 *   cognitiveAccessible={false}
 * />
 */
const GameInfo: React.FC<GameInfoProps> = ({
                                               title,
                                               thumbnail,
                                               developer,
                                               categories,
                                               appleLink,
                                               googleLink,
                                               visionAccessible,
                                               hearingAccessible,
                                               speechAccessible,
                                               motorAccessible,
                                               cognitiveAccessible,
                                               isAdmin,
                                               id,
                                           }) => {
    // Build accessibility support list for screen reader
    const accessibilitySupport = [
        visionAccessible && 'Vision',
        hearingAccessible && 'Hearing',
        speechAccessible && 'Speech',
        motorAccessible && 'Motor',
        cognitiveAccessible && 'Cognitive'
    ].filter(Boolean).join(', ');


    const gameInfoLabel = `${title}. Accessibility support: ${accessibilitySupport || 'none listed'}. Developer: ${developer}. Category: ${categories || 'none specified'}.`;

    return (
        <section
            id="game-info-section"
            className={styles.card}
            aria-label={gameInfoLabel}
            tabIndex={0}
        >
            {/* Game Thumbnail - Left side */}
            {thumbnail && (
                <div className={styles.imageContainer}>
                    <NextImage
                        src={`/${thumbnail}`}
                        alt={`${title} thumbnail`}
                        width={200}
                        height={200}
                        className={styles.thumbnail}
                        priority
                    />
                </div>
            )}

            {/* Game Info - Right side */}
            <div className={styles.content}>
                <h1
                    id="game-title"
                    className={styles.title}
                    tabIndex={-1}
                >
                    {title}
                </h1>

                {/* Accessibility Badges with wrapper for 3-per-row layout */}
                <div className={styles.accessibilityBadgesWrapper}>
                    <AccessibilityBadges
                        visionAccessible={visionAccessible}
                        hearingAccessible={hearingAccessible}
                        speechAccessible={speechAccessible}
                        motorAccessible={motorAccessible}
                        cognitiveAccessible={cognitiveAccessible}
                    />
                </div>

                <div className={styles.metadata}>
                    <div className={styles.metadataItem}>
                        <span className={styles.metadataLabel}>Developer:</span>
                        <span>{developer}</span>
                    </div>
                    <div className={styles.metadataItem}>
                        <span className={styles.metadataLabel}>Category:</span>
                        <span>{categories || 'N/A'}</span>
                    </div>
                </div>

                {/* Store Links */}
                <div className={styles.storeButtons}>
                    <a
                        href={appleLink || '#'}
                        target={appleLink ? '_blank' : undefined}
                        rel={appleLink ? 'noopener noreferrer' : undefined}
                        className={`${styles.storeButton} ${!appleLink ? styles.disabled : ''}`}
                        aria-label={appleLink ? 'Download on App Store' : 'App Store not available'}
                        aria-disabled={!appleLink}
                        onClick={(e) => !appleLink && e.preventDefault()}
                    >
                        <span className={styles.storeButtonText}>App Store</span>
                    </a>

                    <a
                        href={googleLink || '#'}
                        target={googleLink ? '_blank' : undefined}
                        rel={googleLink ? 'noopener noreferrer' : undefined}
                        className={`${styles.storeButton} ${!googleLink ? styles.disabled : ''}`}
                        aria-label={googleLink ? 'Get it on Google Play' : 'Google Play not available'}
                        aria-disabled={!googleLink}
                        onClick={(e) => !googleLink && e.preventDefault()}
                    >
                        <span className={styles.storeButtonText}>Google Play</span>
                    </a>
                    {isAdmin && (
                        <div className={styles.adminActions}>
                            <a
                                href={`/admin/games/${id}/edit`}
                                className={styles.editButton}
                                aria-label="Edit this game"
                            >
                                Edit Game
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default GameInfo;