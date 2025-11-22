/**
 * Custom hook for voice commands on Game Details Page
 *
 * Handles voice interactions for clicking store buttons (App Store, Google Play)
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
     * Voice commands for the game details page
     */
    const commands = [
        { command: 'click app store', callback: clickAppStore },
        { command: 'open app store', callback: clickAppStore },
        { command: 'click google play', callback: clickGooglePlay },
        { command: 'open google play', callback: clickGooglePlay },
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