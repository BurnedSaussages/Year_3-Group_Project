/**
 * Accessibility Badges Component
 *
 * Displays accessibility support badges with icons for each category.
 * Only shows badges for accessibility features that are supported.
 * Uses existing tag styles from games.module.css
 */

import React from 'react';
import EyeIcon from '@/components/icons/eyeIcon';
import EarIcon from '@/components/icons/earIcon';
import SpeechIcon from '@/components/icons/speechIcon';
import HandIcon from '@/components/icons/handIcon';
import BrainIcon from '@/components/icons/brainIcon';
import styles from '@/styles/games.module.css';

/**
 * Props for the AccessibilityBadges component
 */
interface AccessibilityBadgesProps {
    visionAccessible: boolean;
    hearingAccessible: boolean;
    speechAccessible: boolean;
    motorAccessible: boolean;
    cognitiveAccessible: boolean;
}

/**
 * Renders accessibility support badges
 *
 * @returns a list of accessibility badges for supported features
 *
 * @example
 * <AccessibilityBadges
 *   visionAccessible={true}
 *   hearingAccessible={false}
 *   speechAccessible={true}
 *   motorAccessible={true}
 *   cognitiveAccessible={false}
 * />
 */
const AccessibilityBadges: React.FC<AccessibilityBadgesProps> = ({
                                                                     visionAccessible,
                                                                     hearingAccessible,
                                                                     speechAccessible,
                                                                     motorAccessible,
                                                                     cognitiveAccessible,
                                                                 }) => {
    return (
        <ul className={styles['tag-list']}>
            {visionAccessible ? (
                <li className={styles['tag-list-item']}>
                    <p className={`${styles['results-tag']} ${styles['vision-tag']}`}>
                        <EyeIcon color="var(--visual-text)" className={styles['icon']} />
                        Vision
                    </p>
                </li>
            ) : null}

            {hearingAccessible ? (
                <li className={styles['tag-list-item']}>
                    <p className={`${styles['results-tag']} ${styles['hearing-tag']}`}>
                        <EarIcon color="var(--hearing-text)" className={styles['icon']} />
                        Hearing
                    </p>
                </li>
            ) : null}

            {speechAccessible ? (
                <li className={styles['tag-list-item']}>
                    <p className={`${styles['results-tag']} ${styles['speech-tag']}`}>
                        <SpeechIcon color="var(--speech-text)" className={styles['icon']} />
                        Speech
                    </p>
                </li>
            ) : null}

            {motorAccessible ? (
                <li className={styles['tag-list-item']}>
                    <p className={`${styles['results-tag']} ${styles['motor-tag']}`}>
                        <HandIcon color="var(--mobility-text)" className={styles['icon']} />
                        Motor
                    </p>
                </li>
            ) : null}

            {cognitiveAccessible ? (
                <li className={styles['tag-list-item']}>
                    <p className={`${styles['results-tag']} ${styles['cognitive-tag']}`}>
                        <BrainIcon color="var(--cognitive-text)" className={styles['icon']} />
                        Cognitive
                    </p>
                </li>
            ) : null}
        </ul>
    );
};

export default AccessibilityBadges;