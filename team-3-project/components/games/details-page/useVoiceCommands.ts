/**
 * Custom hook for voice commands on Game Details Page
 *
 * Handles voice interactions for:
 * - Clicking store buttons (App Store, Google Play)
 * - Navigating to text sections (for screen reader users)
 * - Reviews section interactions (sorting, viewing, replying)
 */

import { useEffect, useCallback, useRef } from 'react';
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

    // Track currently focused review index for next/previous navigation
    const currentReviewIndex = useRef<number>(0);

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
            // https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView
            section.scrollIntoView({ behavior: 'smooth' });
            section.focus();
        }
    }, []);

    /**
     * Focus on a specific review by index
     */
    const focusReview = useCallback((index: number) => {
        const reviews = document.querySelectorAll('[data-review-item]');
        console.log(`Found ${reviews.length} reviews, trying to focus on index ${index}`);

        if (reviews[index]) {
            currentReviewIndex.current = index;
            const element = reviews[index] as HTMLElement;

            if (element && typeof element.scrollIntoView === 'function') {
                element.scrollIntoView({ behavior: 'smooth' });

                // Force focus with a slight delay to ensure scroll completes
                setTimeout(() => {
                    element.focus({ preventScroll: true });
                    console.log(`Focused on review ${index + 1}`);
                    console.log('Active element:', document.activeElement);
                }, 100);
            } else {
                console.error('Element does not support scrollIntoView');
            }
        } else {
            console.warn(`Review ${index + 1} not found. Only ${reviews.length} reviews available.`);
        }
    }, []);

    /**
     * Navigate to next review
     */
    const nextReview = useCallback(() => {
        const reviews = document.querySelectorAll('[data-review-item]');
        const nextIndex = currentReviewIndex.current + 1;
        if (nextIndex < reviews.length) {
            focusReview(nextIndex);
        } else {
            console.log('Already at last review');
        }
    }, [focusReview]);

    /**
     * Navigate to previous review
     */
    const previousReview = useCallback(() => {
        const prevIndex = currentReviewIndex.current - 1;
        if (prevIndex >= 0) {
            focusReview(prevIndex);
        } else {
            console.log('Already at first review');
        }
    }, [focusReview]);

    /**
     * Click a button within the currently focused review
     */
    const clickButtonInCurrentReview = useCallback((buttonClass: string) => {
        const reviews = document.querySelectorAll('[data-review-item]');
        const currentReview = reviews[currentReviewIndex.current];
        if (currentReview) {
            const button = currentReview.querySelector(`[data-${buttonClass}]`) as HTMLButtonElement;
            if (button) {
                button.click();
            }
        }
    }, []);

    // Track currently focused reply index
    const currentReplyIndex = useRef<number>(0);

    /**
     * Focus on a specific reply by index within current review
     */
    const focusReply = useCallback((index: number) => {
        const reviews = document.querySelectorAll('[data-review-item]');
        const currentReview = reviews[currentReviewIndex.current];

        if (currentReview) {
            const replies = currentReview.querySelectorAll('[data-reply-item]');
            console.log(`Found ${replies.length} replies in current review, trying to focus on index ${index}`);

            if (replies[index]) {
                currentReplyIndex.current = index;
                const element = replies[index] as HTMLElement;

                if (element && typeof element.scrollIntoView === 'function') {
                    element.scrollIntoView({ behavior: 'smooth' });
                    setTimeout(() => {
                        element.focus({ preventScroll: true });
                        console.log(`Focused on reply ${index + 1}`);
                    }, 100);
                }
            } else {
                console.warn(`Reply ${index + 1} not found. Only ${replies.length} replies available.`);
            }
        }
    }, []);

    /**
     * Navigate to next reply
     */
    const nextReply = useCallback(() => {
        const reviews = document.querySelectorAll('[data-review-item]');
        const currentReview = reviews[currentReviewIndex.current];

        if (currentReview) {
            const replies = currentReview.querySelectorAll('[data-reply-item]');
            const nextIndex = currentReplyIndex.current + 1;

            if (nextIndex < replies.length) {
                focusReply(nextIndex);
            } else {
                console.log('Already at last reply');
            }
        }
    }, [focusReply]);

    /**
     * Navigate to previous reply
     */
    const previousReply = useCallback(() => {
        const prevIndex = currentReplyIndex.current - 1;

        if (prevIndex >= 0) {
            focusReply(prevIndex);
        } else {
            console.log('Already at first reply');
        }
    }, [focusReply]);

    /**
     * Click helpful button in current reply
     */
    const clickReplyHelpful = useCallback(() => {
        const reviews = document.querySelectorAll('[data-review-item]');
        const currentReview = reviews[currentReviewIndex.current];

        if (currentReview) {
            const replies = currentReview.querySelectorAll('[data-reply-item]');
            const currentReply = replies[currentReplyIndex.current];

            if (currentReply) {
                const helpfulButton = currentReply.querySelector('[data-reply-helpful-button]') as HTMLButtonElement;
                if (helpfulButton) {
                    helpfulButton.click();
                    console.log('Clicked helpful on reply');
                }
            }
        }
    }, []);

    /**
     * Focus on the rating details of the current review
     */
    const focusRatingDetails = useCallback(() => {
        const reviews = document.querySelectorAll('[data-review-item]');
        const currentReview = reviews[currentReviewIndex.current];

        if (currentReview) {
            const ratingDetails = currentReview.querySelector('[data-rating-details]') as HTMLElement;

            if (ratingDetails) {
                ratingDetails.scrollIntoView({ behavior: 'smooth' });
                setTimeout(() => {
                    ratingDetails.focus({ preventScroll: true });
                }, 100);
            } else {
                console.warn('Rating details not found. Make sure ratings are expanded first.');
            }
        }
    }, []);

    /**
     * Voice commands for the game details page
     */
    const commands = [
        // Navigation to edit page (Admin)
        {
            command: ['edit game', 'edit this game', 'go to edit'],
            callback: () => {
                const editButton = document.querySelector('a[href*="/admin/games/"][href*="/edit"]') as HTMLAnchorElement;
                if (editButton) {
                    editButton.click();
                }
            }
        },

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
        { command: 'get tags', callback: () => focusSection('tags-list-section') },
        { command: 'get tags list', callback: () => focusSection('tags-list-section') },
        { command: 'get reviews', callback: () => focusSection('reviews-section') },

        { command: 'go to game info', callback: () => focusSection('game-info-section') },
        { command: 'go to game information', callback: () => focusSection('game-info-section') },
        { command: 'go to description', callback: () => focusSection('description-section') },
        { command: 'go to ratings', callback: () => focusSection('ratings-section') },
        { command: 'go to user ratings', callback: () => focusSection('ratings-section') },
        { command: 'go to tags', callback: () => focusSection('tags-list-section') },
        { command: 'go to tags list', callback: () => focusSection('tags-list-section') },
        { command: 'go to reviews', callback: () => focusSection('reviews-section') },

        { command: 'focus game info', callback: () => focusSection('game-info-section') },
        { command: 'focus game information', callback: () => focusSection('game-info-section') },
        { command: 'focus description', callback: () => focusSection('description-section') },
        { command: 'focus ratings', callback: () => focusSection('ratings-section') },
        { command: 'focus user ratings', callback: () => focusSection('ratings-section') },
        { command: 'focus tags', callback: () => focusSection('tags-list-section') },
        { command: 'focus tags list', callback: () => focusSection('tags-list-section') },
        { command: 'focus reviews', callback: () => focusSection('reviews-section') },

        { command: 'show game info', callback: () => focusSection('game-info-section') },
        { command: 'show game information', callback: () => focusSection('game-info-section') },
        { command: 'show description', callback: () => focusSection('description-section') },
        { command: 'show ratings', callback: () => focusSection('ratings-section') },
        { command: 'show user ratings', callback: () => focusSection('ratings-section') },
        { command: 'show tags', callback: () => focusSection('tags-list-section') },
        { command: 'show tags list', callback: () => focusSection('tags-list-section') },
        { command: 'show reviews', callback: () => focusSection('reviews-section') },

        // Rate and Review button
        {
            command: 'rate and review',
            callback: () => {
                const rateButton = document.querySelector('button[aria-label="Write a review for this game"]') as HTMLButtonElement;
                if (rateButton) rateButton.click();
            }
        },
        {
            command: 'write a review',
            callback: () => {
                const rateButton = document.querySelector('button[aria-label="Write a review for this game"]') as HTMLButtonElement;
                if (rateButton) rateButton.click();
            }
        },
        {
            command: 'write review',
            callback: () => {
                const rateButton = document.querySelector('button[aria-label="Write a review for this game"]') as HTMLButtonElement;
                if (rateButton) rateButton.click();
            }
        },


        // Sort dropdown commands
        {
            command: 'open sort',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },
        // Accent issues
        {
            command: 'open sword',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },
        {
            command: 'open sour',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },
        {
            command: 'open source',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },
        {
            command: 'open sold',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },

        {
            command: 'click sort',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },
        // Accent issues
        {
            command: 'click sword',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },
        {
            command: 'click sour',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },
        {
            command: 'click source',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },
        {
            command: 'click sold',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },

        {
            command: 'sort reviews',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },
        // Accent issues
        {
            command: 'sword reviews',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },

        {
            command: 'salt reviews',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },

        {
            command: 'sore reviews',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },
        {
            command: 'sold reviews',
            callback: () => {
                const sortButton = document.querySelector('button[aria-label="Sort reviews by"]') as HTMLButtonElement;
                if (sortButton) sortButton.click();
            }
        },

        // Sort options

        {
            command: 'most recent',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const recentOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Most Recent')) as HTMLDivElement;
                if (recentOption) recentOption.click();
            }
        },
        {
            command: 'sort by most recent',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const recentOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Most Recent')) as HTMLDivElement;
                if (recentOption) recentOption.click();
            }
        },
        // Accent issues
        {
            command: 'stored by most recent',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const recentOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Most Recent')) as HTMLDivElement;
                if (recentOption) recentOption.click();
            }
        },
        {
            command: 'sold by most recent',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const recentOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Most Recent')) as HTMLDivElement;
                if (recentOption) recentOption.click();
            }
        },
        {
            command: 'sought by most recent',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const recentOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Most Recent')) as HTMLDivElement;
                if (recentOption) recentOption.click();
            }
        },


        {
            command: 'most helpful',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const helpfulOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Most Helpful')) as HTMLDivElement;
                if (helpfulOption) helpfulOption.click();
            }
        },
        {
            command: 'sort by most helpful',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const helpfulOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Most Helpful')) as HTMLDivElement;
                if (helpfulOption) helpfulOption.click();
            }
        },
        // Accent issues
        {
            command: 'stored by most helpful',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const helpfulOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Most Helpful')) as HTMLDivElement;
                if (helpfulOption) helpfulOption.click();
            }
        },
        {
            command: 'sold by most helpful',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const helpfulOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Most Helpful')) as HTMLDivElement;
                if (helpfulOption) helpfulOption.click();
            }
        },
        {
            command: 'sought by most helpful',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const helpfulOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Most Helpful')) as HTMLDivElement;
                if (helpfulOption) helpfulOption.click();
            }
        },

        {
            command: 'vision',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const visionOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Vision')) as HTMLDivElement;
                if (visionOption) visionOption.click();
            }
        },
        {
            command: 'highest vision rating',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const visionOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Vision')) as HTMLDivElement;
                if (visionOption) visionOption.click();
            }
        },
        {
            command: 'sort by vision',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const visionOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Vision')) as HTMLDivElement;
                if (visionOption) visionOption.click();
            }
        },
        // Accent issues
        {
            command: 'sought by vision',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const visionOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Vision')) as HTMLDivElement;
                if (visionOption) visionOption.click();
            }
        },
        {
            command: 'sold by vision',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const visionOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Vision')) as HTMLDivElement;
                if (visionOption) visionOption.click();
            }
        },
        {
            command: 'stored by vision',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const visionOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Vision')) as HTMLDivElement;
                if (visionOption) visionOption.click();
            }
        },


        {
            command: 'hearing',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const hearingOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Hearing')) as HTMLDivElement;
                if (hearingOption) hearingOption.click();
            }
        },
        {
            command: 'highest hearing rating',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const hearingOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Hearing')) as HTMLDivElement;
                if (hearingOption) hearingOption.click();
            }
        },
        {
            command: 'sort by hearing',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const hearingOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Hearing')) as HTMLDivElement;
                if (hearingOption) hearingOption.click();
            }
        },
        // Accent issues
        {
            command: 'sought by hearing',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const hearingOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Hearing')) as HTMLDivElement;
                if (hearingOption) hearingOption.click();
            }
        },
        {
            command: 'sold by hearing',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const hearingOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Hearing')) as HTMLDivElement;
                if (hearingOption) hearingOption.click();
            }
        },
        {
            command: 'stored by hearing',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const hearingOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Hearing')) as HTMLDivElement;
                if (hearingOption) hearingOption.click();
            }
        },


        {
            command: 'speech',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const speechOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Speech')) as HTMLDivElement;
                if (speechOption) speechOption.click();
            }
        },
        {
            command: 'highest speech rating',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const speechOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Speech')) as HTMLDivElement;
                if (speechOption) speechOption.click();
            }
        },
        {
            command: 'sort by speech',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const speechOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Speech')) as HTMLDivElement;
                if (speechOption) speechOption.click();
            }
        },
        // Accent issues
        {
            command: 'sought by speech',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const speechOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Speech')) as HTMLDivElement;
                if (speechOption) speechOption.click();
            }
        },
        {
            command: 'sold by speech',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const speechOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Speech')) as HTMLDivElement;
                if (speechOption) speechOption.click();
            }
        },
        {
            command: 'stored by speech',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const speechOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Speech')) as HTMLDivElement;
                if (speechOption) speechOption.click();
            }
        },


        {
            command: 'motor',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const motorOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Motor')) as HTMLDivElement;
                if (motorOption) motorOption.click();
            }
        },
        {
            command: 'highest motor rating',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const motorOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Motor')) as HTMLDivElement;
                if (motorOption) motorOption.click();
            }
        },
        {
            command: 'sort by motor',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const motorOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Motor')) as HTMLDivElement;
                if (motorOption) motorOption.click();
            }
        },
        // Accent issues
        {
            command: 'sought by motor',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const motorOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Motor')) as HTMLDivElement;
                if (motorOption) motorOption.click();
            }
        },
        {
            command: 'sold by motor',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const motorOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Motor')) as HTMLDivElement;
                if (motorOption) motorOption.click();
            }
        },
        {
            command: 'stored by motor',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const motorOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Motor')) as HTMLDivElement;
                if (motorOption) motorOption.click();
            }
        },
        {
            command: 'cognitive',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const cognitiveOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Cognitive')) as HTMLDivElement;
                if (cognitiveOption) cognitiveOption.click();
            }
        },
        {
            command: 'highest cognitive rating',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const cognitiveOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Cognitive')) as HTMLDivElement;
                if (cognitiveOption) cognitiveOption.click();
            }
        },
        {
            command: 'sort by cognitive',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const cognitiveOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Cognitive')) as HTMLDivElement;
                if (cognitiveOption) cognitiveOption.click();
            }
        },
        // Accent issues
        {
            command: 'sought by cognitive',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const cognitiveOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Cognitive')) as HTMLDivElement;
                if (cognitiveOption) cognitiveOption.click();
            }
        },
        {
            command: 'sold by cognitive',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const cognitiveOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Cognitive')) as HTMLDivElement;
                if (cognitiveOption) cognitiveOption.click();
            }
        },
        {
            command: 'stored by cognitive',
            callback: () => {
                const sortOptions = document.querySelectorAll('[role="option"]');
                const cognitiveOption = Array.from(sortOptions).find(opt => opt.textContent?.includes('Cognitive')) as HTMLDivElement;
                if (cognitiveOption) cognitiveOption.click();
            }
        },

        // Next/Previous review navigation
        { command: 'next review', callback: () => { nextReview(); } },
        { command: 'previous review', callback: () => { previousReview(); } },

        // Focus on specific reviews
        { command: 'first review', callback: () => { focusReview(0); } },
        { command: 'second review', callback: () => { focusReview(1); } },
        { command: 'third review', callback: () => { focusReview(2); } },

        // View/Hide rating in current review
        { command: 'view rating', callback: () => { clickButtonInCurrentReview('view-rating-button'); } },
        //Accent issues
        { command: 'fuel rating', callback: () => { clickButtonInCurrentReview('view-rating-button'); } },
        { command: 'show rating', callback: () => { clickButtonInCurrentReview('view-rating-button'); } },

        { command: 'focus rating', callback: () => { focusRatingDetails(); } },
        { command: 'read rating', callback: () => { focusRatingDetails(); } },
        { command: 'show rating details', callback: () => { focusRatingDetails(); } },
        { command: 'hide rating', callback: () => { clickButtonInCurrentReview('view-rating-button'); } },
        // Accent issues
        { command: 'hydrating', callback: () => { clickButtonInCurrentReview('view-rating-button'); } },
        { command: 'hyde rating', callback: () => { clickButtonInCurrentReview('view-rating-button'); } },
        { command: 'height rating', callback: () => { clickButtonInCurrentReview('view-rating-button'); } },

        // Helpful button in current review
        { command: 'click helpful', callback: () => { clickButtonInCurrentReview('helpful-button'); } },
        { command: 'mark helpful', callback: () => { clickButtonInCurrentReview('helpful-button'); } },

        // Reply button in current review
        { command: 'reply', callback: () => { clickButtonInCurrentReview('reply-button'); } },
        { command: 'click reply', callback: () => { clickButtonInCurrentReview('reply-button'); } },
        { command: 'reply to review', callback: () => { clickButtonInCurrentReview('reply-button'); } },

        // View/Hide replies in current review
        { command: 'view replies', callback: () => { clickButtonInCurrentReview('view-replies-button'); } },
        { command: 'show replies', callback: () => { clickButtonInCurrentReview('view-replies-button'); } },
        { command: 'show replace', callback: () => { clickButtonInCurrentReview('view-replies-button'); } }, // Accent issues
        { command: 'hide replies', callback: () => { clickButtonInCurrentReview('view-replies-button'); } },

        // Report button in current review
        { command: 'report', callback: () => { clickButtonInCurrentReview('report-button'); } },
        { command: 'report review', callback: () => { clickButtonInCurrentReview('report-button'); } },

        // Reply navigation in current review
        { command: 'first reply', callback: () => { focusReply(0); } },
        { command: 'second reply', callback: () => { focusReply(1); } },
        { command: 'third reply', callback: () => { focusReply(2); } },
        { command: 'next reply', callback: () => { nextReply(); } },
        { command: 'previous reply', callback: () => { previousReply(); } },

        // Reply interactions
        { command: 'like reply', callback: () => { clickReplyHelpful(); } },
        { command: 'click reply helpful', callback: () => { clickReplyHelpful(); } },
        { command: 'mark reply helpful', callback: () => { clickReplyHelpful(); } },

        // Load more reviews
        { command: 'load more', callback: () => { const btn = document.querySelector('[data-load-more-button]') as HTMLButtonElement; if (btn) btn.click(); } },
        { command: 'load more reviews', callback: () => { const btn = document.querySelector('[data-load-more-button]') as HTMLButtonElement; if (btn) btn.click(); } },
        { command: 'show more reviews', callback: () => { const btn = document.querySelector('[data-load-more-button]') as HTMLButtonElement; if (btn) btn.click(); } },

    ];

    const { browserSupportsSpeechRecognition, listening, transcript, resetTranscript} = useSpeechRecognition({ commands });
    
    /**
     * Log what the microphone is hearing
     */
    useEffect(() => {
        if (transcript) {
            console.log('Voice Input:', transcript);
            // Reset transcript after 2 seconds of the last word
            // This prevents the transcript from accumulating
            const timeoutId = setTimeout(() => {
                resetTranscript();
            }, 2000);

            return () => clearTimeout(timeoutId);
        }
    }, [transcript, resetTranscript]);

    /**
     * Start listening for voice commands on mount
     */
    useEffect(() => {
        if (browserSupportsSpeechRecognition) {
            console.log('Voice recognition started - listening for commands...');
            SpeechRecognition.startListening({ continuous: true });
        } else {
            console.warn('Browser does not support speech recognition');
        }
        return () => {
            console.log('Voice recognition stopped');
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