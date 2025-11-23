/**
 * Custom hook for voice commands on Game Details Page
 *
 * Handles voice interactions for:
 * - Clicking store buttons (App Store, Google Play)
 * - Navigating to text sections (for screen reader users)
 */

import { useEffect, useCallback } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

interface UseVoiceCommandsProps {
    hasAppStoreLink: boolean;
    hasGooglePlayLink: boolean;
}

/**
 * Custom hook for voice command recognition on game details page
 *
 * @param hasAppStoreLink - Whether the App Store link is available
 * @param hasGooglePlayLink - Whether the Google Play link is available
 * @returns Voice recognition state
 */
export function useVoiceCommands({ hasAppStoreLink, hasGooglePlayLink }: UseVoiceCommandsProps) {

    /**
     * Click App Store button if available
     */
    const clickAppStore = useCallback(() => {
        if (hasAppStoreLink) {
            const appStoreButton = document.querySelector('a[aria-label="Download on App Store"]') as HTMLAnchorElement;
            if (appStoreButton) {
                appStoreButton.click();
            }
        }
    }, [hasAppStoreLink]);

    /**
     * Click Google Play button if available
     */
    const clickGooglePlay = useCallback(() => {
        if (hasGooglePlayLink) {
            const googlePlayButton = document.querySelector('a[aria-label="Get it on Google Play"]') as HTMLAnchorElement;
            if (googlePlayButton) {
                googlePlayButton.click();
            }
        }
    }, [hasGooglePlayLink]);

    /**
     * Focus on a section by its ID so screen readers can read the content
     */
    const focusSection = useCallback((sectionId: string) => {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
            section.focus();
        }
    }, []);

    /**
     * Voice commands for the game details page
     */
    const commands = [
        // Store button commands
        { command: 'click app store', callback: clickAppStore },
        { command: 'open app store', callback: clickAppStore },
        { command: 'click google play', callback: clickGooglePlay },
        { command: 'open google play', callback: clickGooglePlay },

        // Section navigation commands (for screen reader users)
        { command: 'get game info', callback: () => focusSection('game-info-section') },
        { command: 'get game information', callback: () => focusSection('game-info-section') },
        { command: 'get description', callback: () => focusSection('description-section') },
        { command: 'get ratings', callback: () => focusSection('ratings-section') },
        { command: 'get user ratings', callback: () => focusSection('ratings-section') },
        { command: 'get accessibility', callback: () => focusSection('accessibility-details-section') },
        { command: 'get accessibility details', callback: () => focusSection('accessibility-details-section') },

        { command: 'go to game info', callback: () => focusSection('game-info-section') },
        { command: 'go to game information', callback: () => focusSection('game-info-section') },
        { command: 'go to description', callback: () => focusSection('description-section') },
        { command: 'go to ratings', callback: () => focusSection('ratings-section') },
        { command: 'go to user ratings', callback: () => focusSection('ratings-section') },
        { command: 'go to accessibility', callback: () => focusSection('accessibility-details-section') },
        { command: 'go to accessibility details', callback: () => focusSection('accessibility-details-section') },


    ];

    const { browserSupportsSpeechRecognition, listening } = useSpeechRecognition({ commands });

    /**
     * Start listening for voice commands on mount
     */
    useEffect(() => {
        if (browserSupportsSpeechRecognition) {
            SpeechRecognition.startListening({ continuous: true });
        }
        return () => {
            SpeechRecognition.stopListening();
        };
    }, [browserSupportsSpeechRecognition]);

    /**
     * Restart listening if it stops unexpectedly
     */
    useEffect(() => {
        if (browserSupportsSpeechRecognition && !listening) {
            SpeechRecognition.startListening({ continuous: true });
        }
    }, [browserSupportsSpeechRecognition, listening]);

    return { browserSupportsSpeechRecognition, listening };
}