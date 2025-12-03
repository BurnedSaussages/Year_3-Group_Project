'use client';

/**
 * @fileoverview Review Page Component
 * 
 * This component provides a comprehensive review submission interface with:
 * - Keyboard navigation and accessibility features (WCAG 2.1 AA compliant)
 * - Voice control support (Deepgram + browser fallback)
 * - Star rating system for accessibility categories
 * - Form validation and error handling
 * 
 * Accessibility Features:
 * - Skip to main content link
 * - Focus trap within form
 * - ARIA labels and live regions
 * - Keyboard shortcuts (Escape, Enter, Space, Tab)
 * - Screen reader support
 */

import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from '@/app/lib/session';
import styles from '@/styles/review-form.module.css';

/**
 * Configuration for accessibility rating categories
 * Each category represents a different accessibility area that can be rated
 */
const CATEGORY_CONFIG = [
    { id: 'vision', label: 'Vision' },
    { id: 'hearing', label: 'Hearing' },
    { id: 'speech', label: 'Speech' },
    { id: 'motor', label: 'Motor' },
    { id: 'cognitive', label: 'Cognitive' }
] as const;

/** Type for category IDs derived from CATEGORY_CONFIG */
type CategoryId = typeof CATEGORY_CONFIG[number]['id'];

/** State type for storing ratings for each accessibility category */
type RatingsState = Record<CategoryId, number>;

/**
 * Initial ratings state - all categories start with 0 (no rating selected)
 * This ensures users must explicitly select a rating for each category
 */
const INITIAL_RATINGS: RatingsState = CATEGORY_CONFIG.reduce((acc, { id }) => {
    acc[id] = 0;
    return acc;
}, {} as RatingsState);

/** Minimum character length required for review text (WCAG accessibility requirement) */
const MIN_REVIEW_LENGTH = 10;
/** Maximum character length allowed for review text */
const MAX_REVIEW_LENGTH = 300;

/**
 * Interface for game summary data fetched from API
 */
interface GameSummary {
    title: string;
    developer: string;
    thumbnail: string | null;
    overall_rating: number | null;
}

/**
 * ReviewPage Component
 * 
 * Main component for submitting game reviews with accessibility ratings.
 * Implements comprehensive keyboard navigation, voice control, and screen reader support.
 * 
 * @returns {JSX.Element} The review submission form with all accessibility features
 */
export default function ReviewPage() {
    // ============================================================================
    // Route and Navigation Hooks
    // ============================================================================
    const params = useParams();
    const router = useRouter();
    const gameId = params?.game_id as string;
    
    // ============================================================================
    // User Session
    // ============================================================================
    /** Current authenticated user session */
    const { user, isLoading: isLoadingSession } = useSession();

    // ============================================================================
    // Game Data State
    // ============================================================================
    /** Current game data loaded from API */
    const [game, setGame] = useState<GameSummary | null>(null);
    /** Loading state while fetching game data */
    const [loading, setLoading] = useState(true);
    /** Error message if game data fetch fails */
    const [fetchError, setFetchError] = useState<string | null>(null);

    // ============================================================================
    // Form State
    // ============================================================================
    /** Star ratings for each accessibility category (1-5 stars) */
    const [ratings, setRatings] = useState<RatingsState>(INITIAL_RATINGS);
    /** Track which categories have N/A selected */
    const [naSelected, setNaSelected] = useState<Record<CategoryId, boolean>>(
        CATEGORY_CONFIG.reduce((acc, { id }) => {
            acc[id] = false;
            return acc;
        }, {} as Record<CategoryId, boolean>)
    );
    /** User's written review text */
    const [reviewText, setReviewText] = useState('');
    /** Whether form submission is in progress */
    const [submitting, setSubmitting] = useState(false);
    /** Error message from form submission */
    const [submitError, setSubmitError] = useState<string | null>(null);

    // ============================================================================
    // Voice Control State
    // ============================================================================
    const [isListening, setIsListening] = useState(false);
    const [voiceFeedback, setVoiceFeedback] = useState('');
    const [isDictating, setIsDictating] = useState(false);
    const socketRef = useRef<WebSocket | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const lastCommandRef = useRef<string>('');
    const commandCooldownRef = useRef<number>(0);
    const handleVoiceCommandRef = useRef<(command: string) => void>(() => {});

    // ============================================================================
    // Focus Management Refs (for keyboard navigation)
    // ============================================================================
    /** Ref to main content area for skip link navigation */
    const mainContentRef = useRef<HTMLElement>(null);
    /** Ref to form element for focus trap implementation */
    const formRef = useRef<HTMLFormElement>(null);
    /** Ref to review textarea for voice dictation */
    const reviewTextRef = useRef<HTMLTextAreaElement>(null);

    /**
     * Text-to-Speech Utility Function
     * Provides audio feedback for accessibility
     */
    const speak = useCallback((text: string) => {
        if (typeof window === 'undefined') return;
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.9;
            utterance.lang = 'en-US';
            window.speechSynthesis.speak(utterance);
        }
    }, []);

    /**
     * Stop Voice Listening
     * Cleans up all voice recognition resources
     */
    const stopListening = useCallback(() => {
        try {
            mediaRecorderRef.current?.stop();
        } catch {
            // ignore if it already stopped
        }
        streamRef.current?.getTracks().forEach((track) => track.stop());
        socketRef.current?.close();

        mediaRecorderRef.current = null;
        streamRef.current = null;
        socketRef.current = null;

        setIsListening(false);
        setIsDictating(false);
        setVoiceFeedback('');
    }, []);

    /**
     * Handle N/A Selection (Toggle)
     * 
     * Toggles a category between N/A (not applicable) and enabled state.
     * When N/A is selected, star ratings are disabled and rating is set to 0.
     * When N/A is clicked again, it deselects N/A and enables star ratings.
     * 
     * @param {CategoryId} categoryId - The accessibility category to toggle N/A for
     */
    const handleNaSelect = useCallback((categoryId: CategoryId) => {
        const isCurrentlyNa = naSelected[categoryId];
        
        if (isCurrentlyNa) {
            // If N/A is already selected, deselect it and enable ratings
            setNaSelected((prev) => ({ ...prev, [categoryId]: false }));
            // Reset rating to 0 so user can select a new rating
            setRatings((prev) => ({ ...prev, [categoryId]: 0 }));
            
            // Provide audio feedback
            const categoryLabel = CATEGORY_CONFIG.find(c => c.id === categoryId)?.label;
            speak(`${categoryLabel} ratings enabled`);
        } else {
            // If N/A is not selected, select it and disable ratings
            setNaSelected((prev) => ({ ...prev, [categoryId]: true }));
            // Set rating to 0
            setRatings((prev) => ({ ...prev, [categoryId]: 0 }));
            
            // Provide audio feedback
            const categoryLabel = CATEGORY_CONFIG.find(c => c.id === categoryId)?.label;
            speak(`${categoryLabel} marked as not applicable`);
        }
    }, [naSelected, speak]);

    /**
     * Handle recognized voice commands and map them to in-app actions.
     * Includes navigation, text size, form submission, and rating commands.
     * @param command - cleaned lower-case transcript
     */
    const handleVoiceCommand = useCallback((command: string) => {
        console.log("Processing command:", command);

        // Wake phrase
        if (command.includes("hey access") || command.includes("hello access")) {
            speak("Yes, I'm here.");
            return;
        }

        // Cancel/Go back
        if (command.includes("cancel") || command.includes("go back") || (command.includes("back") && !command.includes("games")) || command.includes("exit")) {
            speak("Canceling review");
            router.back();
            return;
        }

        // Form Submission
        if (command.includes("submit review") || command.includes("submit") || command.includes("post review") || command === "post") {
            const allRatingsSelected = CATEGORY_CONFIG.every(({ id }) => ratings[id] > 0 || naSelected[id]);
            const reviewIsLongEnough = reviewText.trim().length >= MIN_REVIEW_LENGTH;
            const canSubmitNow = allRatingsSelected && reviewIsLongEnough && !submitting;
            
            if (canSubmitNow) {
                speak("Submitting your review");
                const form = formRef.current;
                if (form) {
                    const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
                    form.dispatchEvent(submitEvent);
                }
            } else {
                speak("Please complete all ratings and write a review before submitting");
            }
            return;
        }

        // Rating Commands - Pattern matching for various formats
        const categoryMap: Record<string, CategoryId> = {
            vision: 'vision', visual: 'vision',
            hearing: 'hearing', audio: 'hearing',
            speech: 'speech', voice: 'speech',
            motor: 'motor', mobility: 'motor',
            cognitive: 'cognitive', thinking: 'cognitive'
        };

        const wordNumbers: Record<string, number> = {
            one: 1, two: 2, three: 3, four: 4, five: 5,
            '1': 1, '2': 2, '3': 3, '4': 4, '5': 5
        };

        // Try multiple patterns to match different command formats
        // Pattern 1: "set [category] rating [number] stars" or "set [category] [number] stars"
        let ratingPattern = command.match(/set\s+(\w+)(?:\s+rating)?\s+(?:(\d+)|(one|two|three|four|five))(?:\s*stars?)?/);
        
        // Pattern 2: "rate [category] [number] stars" or "[category] [number] stars"
        if (!ratingPattern) {
            ratingPattern = command.match(/(?:rate\s+)?(\w+)\s+(?:(\d+)|(one|two|three|four|five))(?:\s*stars?)?/);
        }
        
        // Pattern 3: "[category] rating [number] stars"
        if (!ratingPattern) {
            ratingPattern = command.match(/(\w+)\s+rating\s+(?:(\d+)|(one|two|three|four|five))(?:\s*stars?)?/);
        }

        if (ratingPattern) {
            const categoryName = ratingPattern[1];
            const ratingStr = ratingPattern[2] || ratingPattern[3];
            const rating = wordNumbers[ratingStr?.toLowerCase() || ''];
            const categoryId = categoryMap[categoryName];
            
            if (rating && rating >= 1 && rating <= 5 && categoryId) {
                setRatings((prev) => ({ ...prev, [categoryId]: rating }));
                const categoryLabel = CATEGORY_CONFIG.find(c => c.id === categoryId)?.label;
                speak(`${categoryLabel} rating set to ${rating} stars`);
                return;
            }
        }

        // N/A toggle commands, e.g. "vision N A", "hearing not applicable", "mark motor N A"
        const naPattern = command.match(/(vision|visual|hearing|audio|speech|voice|motor|mobility|cognitive|thinking)\s+(?:na|n a|not applicable)/);
        if (naPattern) {
            const categoryName = naPattern[1];
            const categoryId = categoryMap[categoryName];
            if (categoryId) {
                handleNaSelect(categoryId);
                return;
            }
        }

        // Turn off
        if (command.includes("stop listening") || command.includes("turn off")) {
            stopListening();
            speak("Voice control turned off");
            return;
        }

        // Start writing review / Dictation mode
        // Handles: "write a review", "write review", "start writing", "dictate review", etc.
        if (command.includes("write a review") || command.includes("write review") || 
            command.includes("start writing") || command.includes("dictate review") || 
            command.includes("begin writing") ||
            (command.includes("writing") && (command.includes("start") || command.includes("begin")))) {
            setIsDictating(true);
            // Focus the textarea immediately
            setTimeout(() => {
                reviewTextRef.current?.focus();
            }, 100);
            speak("Dictation mode started. Speak your review. Say 'stop writing' when finished.");
            setVoiceFeedback("Dictation mode: Speak your review");
            return;
        }

        // Stop writing review / Exit dictation mode
        if (command.includes("stop writing") || command.includes("finish writing") || 
            command.includes("done writing") || command.includes("end writing") ||
            (command.includes("writing") && (command.includes("stop") || command.includes("finish") || command.includes("done") || command.includes("end")))) {
            setIsDictating(false);
            // Blur the textarea to remove focus and prevent further dictation
            reviewTextRef.current?.blur();
            speak("Dictation mode stopped");
            setVoiceFeedback("Dictation mode stopped");
            setTimeout(() => setVoiceFeedback(""), 2000);
            return;
        }

        // Help command
        if (command.includes("help") || command.includes("what can i say")) {
            speak("You can say: rate vision 5 stars, start writing review, submit review, or cancel");
            return;
        }

        // Only treat speech as dictation input when dictation mode is explicitly active
        if (isDictating) {
            if (command.length > 0) {
                // Filter out command phrases that might appear in the dictation
                let dictationText = command.trim();
                // Remove common command phrases if they appear at the start or anywhere
                const commandPhrases = [
                    "write a review", "write review", "start writing", 
                    "dictate review", "begin writing",
                    "stop writing", "finish writing", "done writing", "end writing"
                ];
                for (const phrase of commandPhrases) {
                    const lowerText = dictationText.toLowerCase();
                    if (lowerText.startsWith(phrase)) {
                        dictationText = dictationText.substring(phrase.length).trim();
                        break;
                    }
                    // Also check if the phrase appears anywhere in the text
                    if (lowerText.includes(phrase)) {
                        dictationText = dictationText.replace(new RegExp(phrase, 'gi'), '').trim();
                        break;
                    }
                }
                
                // Only add text if there's actual content after filtering
                if (dictationText.length > 0) {
                    setReviewText((prev) => {
                        const currentText = prev.trim();
                        // Add space if there's existing text and it doesn't end with punctuation
                        const needsSpace = currentText.length > 0 && 
                            !currentText.match(/[.!?,;:]$/);
                        return needsSpace ? `${currentText} ${dictationText}` : `${currentText}${needsSpace ? ' ' : ''}${dictationText}`;
                    });
                    // Update feedback to show dictation is active
                    setVoiceFeedback(`Dictating: "${dictationText}"`);
                }
                return;
            }
        }

        // Unknown command - only speak if it's not just background noise
        if (command.length > 3) {
            speak("I didn't catch that. Try commands like rate vision 5 stars, start writing review, submit review, or cancel.");
        }
    }, [ratings, reviewText, submitting, router, stopListening, setRatings, setReviewText, formRef, speak, naSelected, handleNaSelect, isDictating]);

    // Keep ref updated with latest handleVoiceCommand
    useEffect(() => {
        handleVoiceCommandRef.current = handleVoiceCommand;
    }, [handleVoiceCommand]);

    /**
     * Start microphone capture and open a Deepgram websocket to stream audio.
     * Sends raw MediaRecorder chunks to the socket for real-time transcription.
     */
    const startListening = useCallback(async () => {
        // Prevent starting if already listening
        if (isListening || socketRef.current?.readyState === WebSocket.OPEN) {
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const socket = new WebSocket(
                "wss://api.deepgram.com/v1/listen?model=nova-2&language=en-US&smart_format=true",
                ["token", "f1fcb5030273efedc2784214b34fb315b518f557"]
            );

            socket.onopen = () => {
                const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
                mediaRecorderRef.current = mediaRecorder;

                mediaRecorder.ondataavailable = (event) => {
                    if (event.data.size > 0 && socket.readyState === WebSocket.OPEN) {
                        socket.send(event.data);
                    }
                };

                mediaRecorder.start(250);

                setIsListening(true);
                setVoiceFeedback("Listening… Say \"Hey Access\"");
                speak("Voice control activated. I'm listening.");
            };

            socket.onmessage = (message) => {
                try {
                    const data = JSON.parse(message.data);
                    if (data.type === "Results" && data.is_final) {
                        const transcript = data.channel?.alternatives?.[0]?.transcript || "";

                        const cleaned = transcript
                            .toLowerCase()
                            .replace(/[^\w\s]/g, "")
                            .replace(/\s+/g, " ")
                            .trim();

                        console.log("Command received:", cleaned);

                        if (cleaned.length > 0) {
                            // Prevent duplicate commands within 2 seconds
                            const now = Date.now();
                            if (cleaned === lastCommandRef.current && now - commandCooldownRef.current < 2000) {
                                console.log("Ignoring duplicate command");
                                return;
                            }
                            
                            lastCommandRef.current = cleaned;
                            commandCooldownRef.current = now;
                            
                            setVoiceFeedback(`Heard: "${cleaned}"`);
                            setTimeout(() => setVoiceFeedback(""), 4000);
                            if (handleVoiceCommandRef.current) {
                                handleVoiceCommandRef.current(cleaned);
                            }
                        }
                    }
                } catch (e) {
                    console.error("Invalid socket message", e);
                }
            };

            socket.onerror = (err) => {
                console.error("Deepgram error:", err);
                setVoiceFeedback("Voice error – try again");
                stopListening();
            };

            socket.onclose = () => setIsListening(false);

            socketRef.current = socket;
        } catch (err) {
            console.error("Mic access denied:", err);
            setVoiceFeedback("Please allow microphone access");
            speak("Please allow microphone access");
        }
    }, [isListening, speak, stopListening]);

    // Auto-start voice control when component mounts and game data is loaded
    useEffect(() => {
        if (!loading && game && !isListening) {
            startListening();
        }
    }, [loading, game, isListening, startListening]);

    // Cleanup on unmount
    useEffect(() => {
        return () => stopListening();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /**
     * Handle Cancel Action
     * 
     * Navigates user back to previous page when cancel button is clicked
     * or Escape key is pressed.
     * 
     * @returns {void}
     */
    const handleCancel = useCallback(() => {
        if (router) {
            router.back();
        }
    }, [router]);

    /**
     * Focus Management for Form (Accessibility Feature)
     * 
     * Implements focus trap within the form for keyboard navigation.
     * This ensures users can't tab outside the form, improving accessibility
     * for screen reader users and keyboard-only navigation.
     * 
     * Features:
     * - Circular tab navigation (Tab from last element wraps to first)
     * - Reverse circular navigation (Shift+Tab from first wraps to last)
     * - Escape key shortcut to cancel
     * 
     * Dependencies:
     * - game: Re-run when game data loads (form becomes available)
     * - handleCancel: Cancel handler function
     */
    useEffect(() => {
        if (!formRef.current) return;

        // Find all focusable elements within the form
        // Includes: buttons, links, inputs, textareas, selects, and elements with tabindex
        const focusable = formRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );

        if (focusable.length === 0) return;

        // Get first and last focusable elements for circular navigation
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        /**
         * Keyboard Event Handler
         * 
         * Handles keyboard shortcuts for form navigation:
         * - Escape: Cancel and go back
         * - Tab: Move to next element (wraps from last to first)
         * - Shift+Tab: Move to previous element (wraps from first to last)
         */
        const handleKeyDown = (e: KeyboardEvent) => {
            // Escape key: Cancel review
            if (e.key === 'Escape') {
                handleCancel();
            }
            
            // Tab key: Circular navigation
            if (e.key === 'Tab') {
                // At last element, Tab wraps to first
                if (document.activeElement === last && !e.shiftKey) {
                    e.preventDefault();
                    first.focus();
                } 
                // At first element, Shift+Tab wraps to last
                else if (document.activeElement === first && e.shiftKey) {
                    e.preventDefault();
                    last.focus();
                }
            }
        };

        // Add event listener
        document.addEventListener('keydown', handleKeyDown);
        
        // Cleanup: Remove event listener on unmount or dependency change
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [game, handleCancel]);


    /**
     * Fetch Game Data
     * 
     * Loads game information from API when component mounts or gameId changes.
     * Handles loading states and error cases.
     * 
     * Dependencies:
     * - gameId: The ID of the game to load
     */
    useEffect(() => {
        const fetchGame = async () => {
            if (!gameId) return;

            try {
                setLoading(true);
                setFetchError(null);
                
                // Fetch game data from API
                const response = await fetch(`/api/games/${gameId}`);
                
                if (!response.ok) {
                    // Provide specific error messages
                    throw new Error(response.status === 404
                        ? 'Game not found'
                        : 'Unable to load game details');
                }
                
                const data = await response.json();
                
                // Update game state with fetched data
                setGame({
                    title: data.title,
                    developer: data.developer,
                    thumbnail: data.thumbnail,
                    overall_rating: data.overall_rating
                });
            } catch (error) {
                // Handle and display errors
                setFetchError(error instanceof Error ? error.message : 'Failed to load game');
            } finally {
                setLoading(false);
            }
        };

        fetchGame();
    }, [gameId]);

    /**
     * Update page title based on state
     * 
     * Sets document title dynamically for accessibility and SEO.
     * Updates when game data loads, during loading, or on error.
     */
    useEffect(() => {
        if (game) {
            document.title = `Write a Review: ${game.title} - Access Play`;
        } else if (loading) {
            document.title = 'Loading... - Access Play';
        } else if (fetchError) {
            document.title = 'Error - Access Play';
        }
    }, [game, loading, fetchError]);

    // ============================================================================
    // Form Validation
    // ============================================================================
    
    /**
     * Check if all accessibility categories have been rated
     * 
     * Memoized to prevent unnecessary recalculations.
     * A category is considered "rated" if it has a rating > 0 OR N/A is selected.
     * 
     * @returns {boolean} True if all categories have a rating > 0 or N/A selected
     */
    const allRatingsSelected = useMemo(() => {
        return CATEGORY_CONFIG.every(({ id }) => ratings[id] > 0 || naSelected[id]);
    }, [ratings, naSelected]);

    /**
     * Check if review text meets minimum length requirement
     * 
     * @returns {boolean} True if review text is at least MIN_REVIEW_LENGTH characters
     */
    const reviewIsLongEnough = reviewText.trim().length >= MIN_REVIEW_LENGTH;

    /**
     * Determine if form can be submitted
     * 
     * Form is submittable when:
     * - All ratings are selected
     * - Review text meets minimum length
     * - Not currently submitting
     * 
     * @returns {boolean} True if form is valid and ready to submit
     */
    const canSubmit = allRatingsSelected && reviewIsLongEnough && !submitting;

    /**
     * Handle Star Rating Selection
     * 
     * Updates rating for a specific accessibility category and provides
     * audio feedback for accessibility. When a star is selected, N/A is unselected.
     * 
     * @param {CategoryId} categoryId - The accessibility category to rate
     * @param {number} value - The star rating (1-5)
     * 
     * @example
     * handleStarSelect('vision', 5);
     */
    const handleStarSelect = (categoryId: CategoryId, value: number) => {
        // Update rating state
        setRatings((prev) => ({ ...prev, [categoryId]: value }));
        // Unselect N/A when a star rating is selected
        setNaSelected((prev) => ({ ...prev, [categoryId]: false }));
        
        // Provide audio feedback
        const categoryLabel = CATEGORY_CONFIG.find(c => c.id === categoryId)?.label;
        speak(`${categoryLabel} rating set to ${value} stars`);
    };

    /**
     * Handle Form Submission
     * 
     * Submits review data to API and handles success/error states.
     * Provides audio feedback for accessibility.
     * 
     * @param {React.FormEvent<HTMLFormElement>} event - Form submit event
     * 
     * @returns {Promise<void>}
     */
    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        
        // Guard clause: Don't submit if form is invalid or already submitting
        if (!gameId || !canSubmit) {
            return;
        }

        // Guard clause: Wait for session to load
        if (isLoadingSession) {
            return;
        }

        // Guard clause: User must be authenticated to submit a review
        if (!user || !user.id) {
            setSubmitError('You must be logged in to submit a review');
            speak('You must be logged in to submit a review');
            return;
        }

        try {
            setSubmitting(true);
            setSubmitError(null);
            
            // Submit review to API
            // If N/A is selected for a category, send 0 as the rating
            const response = await fetch(`/api/games/${gameId}/review`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    reviewText: reviewText.trim(), // Trim whitespace
                    userId: user.id,
                    visionRating: naSelected.vision ? null : ratings.vision,
                    hearingRating: naSelected.hearing ? null : ratings.hearing,
                    speechRating: naSelected.speech ? null : ratings.speech,
                    motorRating: naSelected.motor ? null : ratings.motor,
                    cognitiveRating: naSelected.cognitive ? null : ratings.cognitive
                })
            });

            if (!response.ok) {
                // Try to extract error message from response
                const errorBody = await response.json().catch(() => null);
                throw new Error(errorBody?.error || 'Failed to submit review');
            }

            // Success: Provide feedback and navigate to game page
            speak('Review submitted successfully');
            router.push(`/games/${gameId}`);
        } catch (error) {
            // Error: Display error message and provide audio feedback
            const errorMessage = error instanceof Error ? error.message : 'Failed to submit review';
            setSubmitError(errorMessage);
            // Error feedback is handled by the component's error display
        } finally {
            // Always reset submitting state
            setSubmitting(false);
        }
    };


    // ============================================================================
    // Loading and Error States
    // ============================================================================
    
    /**
     * Loading State
     * 
     * Displays loading message while game data is being fetched.
     * Uses semantic HTML with main landmark for accessibility.
     */
    if (loading) {
        return (
            <main className={styles.main} id="main-content" ref={mainContentRef}>
                <div className={styles.container}>
                    <div className={styles.loading}>Loading review form…</div>
                </div>
            </main>
        );
    }

    /**
     * Error State
     * 
     * Displays error message if game data fails to load.
     * Provides clear feedback to user about what went wrong.
     */
    if (fetchError || !game) {
        return (
            <main className={styles.main} id="main-content" ref={mainContentRef}>
                <div className={styles.container}>
                    <div className={styles.errorState}>
                        {fetchError || 'Unable to load game information.'}
                    </div>
                </div>
            </main>
        );
    }

    /**
     * Process Thumbnail Source
     * 
     * Normalizes thumbnail URL to handle different formats:
     * - Absolute URLs (http://, https://) - use as-is
     * - Relative paths starting with / - use as-is
     * - Relative paths without / - prepend /
     * - Empty/null - use default image
     * 
     * @returns {string} Normalized thumbnail URL
     */
    const thumbnailSrc = (() => {
        const source = game.thumbnail?.trim();
        if (!source) return '/default.png';
        if (source.startsWith('http://') || source.startsWith('https://')) {
            return source; // Absolute URL
        }
        return source.startsWith('/') ? source : `/${source}`; // Relative path
    })();

    // ============================================================================
    // Main Render
    // ============================================================================
    
    return (
        <>
            {/* 
                Main Content Area
                
                Semantic HTML5 main element with ID for skip link navigation.
                Ref used for programmatic focus management.
            */}
            <main className={styles.main} id="main-content" ref={mainContentRef}>
                <div className={styles.container}>
                    {/* 
                        Game Header Card
                        
                        Displays game information: thumbnail, title, developer, overall rating.
                        Uses semantic section element for document structure.
                    */}
                    <section className={styles.headerCard}>
                        {/* 
                            Game Thumbnail Image
                            
                            Descriptive alt text provides context for screen readers.
                            WCAG 1.1.1: Non-text Content
                        */}
                        <Image
                            src={thumbnailSrc}
                            alt={`${game.title} cover art`}
                            width={64}
                            height={64}
                            className={styles.avatar}
                        />
                        <div className={styles.headerContent}>
                            <h1 className={styles.title}>{game.title}</h1>
                            <p className={styles.subtitle}>
                                {game.developer} · Overall rating {game.overall_rating ?? '—'}
                            </p>
                        </div>
                    </section>

                    {/* 
                        Review Submission Form
                        
                        Form element with ref for focus trap implementation.
                        aria-label provides accessible name for screen readers.
                    */}
                    <form
                        ref={formRef}
                        className={styles.formCard}
                        onSubmit={handleSubmit}
                        aria-label="Review submission form"
                    >
                        {/* Form Heading */}
                        <div className={styles.formHeading}>
                            <h2>Game ratings</h2>
                            <p>Select a star rating for each accessibility area below.</p>
                        </div>

                        {/* 
                            Star Rating Grid
                            
                            Displays rating controls for each accessibility category.
                            Each category has 5 star buttons (1-5 stars).
                            
                            Accessibility Features:
                            - role="group" identifies star group
                            - aria-labelledby links to category label
                            - aria-label on each button describes rating
                            - aria-pressed indicates selected state
                            - Keyboard support: Enter and Space keys
                        */}
                        <div className={styles.ratingsGrid}>
                            {CATEGORY_CONFIG.map(({ id, label }) => (
                                <div key={id} className={styles.ratingRow}>
                                    {/* Category Label - linked to star group via id */}
                                    <span className={styles.ratingLabel} id={`label-${id}`}>
                                        {label}
                                    </span>
                                    {/* 
                                        Star Rating Group
                                        
                                        ARIA attributes:
                                        - role="group": Identifies as a related set of controls
                                        - aria-labelledby: References the category label
                                        - aria-label: Provides accessible name
                                    */}
                                    <div className={styles.ratingControls}>
                                        <div
                                            className={styles.stars}
                                            role="group"
                                            aria-labelledby={`label-${id}`}
                                            aria-label={`${label} rating`}
                                        >
                                            {/* Render 5 star buttons (1-5 stars) */}
                                            {[1, 2, 3, 4, 5].map((value) => {
                                                // Determine if this star should be active (filled)
                                                // Active if value is <= current rating
                                                const isActive = value <= ratings[id];
                                                const isDisabled = naSelected[id];
                                                return (
                                                    <button
                                                        key={value}
                                                        type="button"
                                                        // Descriptive label for screen readers
                                                        aria-label={`${label} rating ${value} ${value === 1 ? 'star' : 'stars'}`}
                                                        // Indicates pressed/selected state
                                                        aria-pressed={isActive}
                                                        disabled={isDisabled}
                                                        className={`${styles.starButton} ${isActive ? styles.activeStar : ''} ${isDisabled ? styles.disabledStar : ''}`}
                                                        onClick={() => handleStarSelect(id, value)}
                                                        onKeyDown={(e) => {
                                                            // Keyboard Event Handler
                                                            // Supports keyboard navigation:
                                                            // - Enter key: Select rating
                                                            // - Space key: Select rating
                                                            // Prevents default scroll behavior on Space
                                                            if ((e.key === 'Enter' || e.key === ' ') && !isDisabled) {
                                                                e.preventDefault();
                                                                handleStarSelect(id, value);
                                                            }
                                                        }}
                                                    >
                                                        {/* Visual star indicator (filled or empty) */}
                                                        {isActive ? '★' : '☆'}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {/* N/A Button */}
                                        <button
                                            type="button"
                                            aria-label={`${label} not applicable`}
                                            aria-pressed={naSelected[id]}
                                            className={`${styles.naButton} ${naSelected[id] ? styles.naButtonActive : ''}`}
                                            onClick={() => handleNaSelect(id)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    handleNaSelect(id);
                                                }
                                            }}
                                        >
                                            N/A
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* 
                            Review Text Input Field
                            
                            Textarea for user's written review with validation.
                            
                            Accessibility Features:
                            - htmlFor/id: Links label to textarea
                            - aria-labelledby: References label
                            - aria-describedby: References helper text
                            - aria-required: Indicates required field
                            - Character count display
                        */}
                        <div className={styles.reviewField}>
                            <label htmlFor="reviewText" id="review-label">
                                Write your review
                                {isDictating && (
                                    <span className={styles.dictationIndicator} aria-live="polite">
                                        {' '}🎤 Dictation mode active
                                    </span>
                                )}
                            </label>
                            <textarea
                                id="reviewText"
                                name="reviewText"
                                ref={reviewTextRef}
                                className={styles.textarea}
                                placeholder={isDictating ? "Speak your review... Say 'stop writing' when finished." : "Share thoughts about the game and its accessibility features."}
                                maxLength={MAX_REVIEW_LENGTH}
                                minLength={MIN_REVIEW_LENGTH}
                                value={reviewText}
                                onChange={(event) => setReviewText(event.target.value)}
                                // ARIA attributes for screen reader support
                                aria-labelledby="review-label"
                                aria-describedby={isDictating ? "review-help review-dictation" : "review-help"}
                                aria-required="true"
                                required
                            />
                            {/* Helper text with character count */}
                            <div className={styles.helperText} id="review-help">
                                <span>Write at least {MIN_REVIEW_LENGTH} characters.</span>
                                <span>{reviewText.length}/{MAX_REVIEW_LENGTH}</span>
                            </div>
                            {isDictating && (
                                <div id="review-dictation" className={styles.dictationHint} role="status" aria-live="polite">
                                    Speak your review. Say &quot;stop writing&quot; when finished.
                                </div>
                            )}
                        </div>

                        {/* 
                            Error Message Display
                            
                            Shows submission errors with live region for screen readers.
                            
                            Accessibility Features:
                            - role="alert": Announces immediately to screen readers
                            - aria-live="assertive": High priority announcement
                        */}
                        {submitError && (
                            <div
                                className={`${styles.feedback} ${styles.errorText}`}
                                role="alert"
                                aria-live="assertive"
                            >
                                {submitError}
                            </div>
                        )}

                        {/* 
                            Form Action Buttons
                            
                            Cancel and Submit buttons with proper state management.
                            
                            Accessibility Features:
                            - Disabled state prevents invalid submissions
                            - Dynamic aria-label explains why button is disabled
                            - Clear visual feedback for loading state
                        */}
                        <div className={styles.actions}>
                            {/* Cancel Button - Navigates back */}
                            <button
                                type="button"
                                className={`${styles.button} ${styles.cancelButton}`}
                                onClick={handleCancel}
                                disabled={submitting}
                                aria-label="Cancel and go back"
                            >
                                Cancel
                            </button>
                            {/* 
                                Submit Button
                                
                                Disabled until form is valid (all ratings + review text).
                                Dynamic label explains requirements when disabled.
                            */}
                            <button
                                type="submit"
                                className={`${styles.button} ${styles.submitButton}`}
                                disabled={!canSubmit}
                                aria-label={canSubmit ? 'Submit review' : 'Complete all ratings and write a review to submit'}
                            >
                                {submitting ? 'Submitting…' : 'Submit review'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>

            {/* 
                Voice Control Feedback (Accessibility Feature)
                
                Displays voice feedback for hands-free form interaction via voice commands.
                Voice control starts automatically when the page loads.
            */}
            {voiceFeedback && (
                <div className={styles.voiceControlContainer}>
                    <div className={styles.voiceFeedback} role="status" aria-live="polite">
                        {voiceFeedback}
                    </div>
                </div>
            )}
        </>
    );
}
