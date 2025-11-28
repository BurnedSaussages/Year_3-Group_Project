'use client';

import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import styles from '@/styles/review-form.module.css';

const CATEGORY_CONFIG = [
    { id: 'vision', label: 'Vision' },
    { id: 'hearing', label: 'Hearing' },
    { id: 'speech', label: 'Speech' },
    { id: 'motor', label: 'Motor' },
    { id: 'cognitive', label: 'Cognitive' }
] as const;

type CategoryId = typeof CATEGORY_CONFIG[number]['id'];

type RatingsState = Record<CategoryId, number>;

const INITIAL_RATINGS: RatingsState = CATEGORY_CONFIG.reduce((acc, { id }) => {
    acc[id] = 0;
    return acc;
}, {} as RatingsState);

const MIN_REVIEW_LENGTH = 10;
const MAX_REVIEW_LENGTH = 300;
const FALLBACK_USER_ID = 1;

interface GameSummary {
    title: string;
    developer: string;
    thumbnail: string | null;
    overall_rating: number | null;
}

type TextSize = 'normal' | 'large' | 'xl';

export default function ReviewPage() {
    const params = useParams();
    const router = useRouter();
    const gameId = params?.game_id as string;

    const [game, setGame] = useState<GameSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState<string | null>(null);

    const [ratings, setRatings] = useState<RatingsState>(INITIAL_RATINGS);
    const [reviewText, setReviewText] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Voice Control State (Deepgram)
    const [isListening, setIsListening] = useState(false);
    const [voiceFeedback, setVoiceFeedback] = useState('');
    const socketRef = useRef<WebSocket | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    // Text Size Control
    const [textSize, setTextSize] = useState<TextSize>('normal');

    // Focus management refs
    const mainContentRef = useRef<HTMLElement>(null);
    const formRef = useRef<HTMLFormElement>(null);

    // React Speech Recognition (Fallback)
    const { browserSupportsSpeechRecognition } = useSpeechRecognition();

    // Text-to-Speech Utility
    const speak = (text: string) => {
        if (typeof window === 'undefined') return;
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.9;
            utterance.lang = 'en-US';
            window.speechSynthesis.speak(utterance);
        }
    };

    // Voice Command Handler
    const handleVoiceCommand = (command: string) => {
        console.log('Command received:', command);
        const cleaned = command.toLowerCase().trim();

        // Wake phrase
        if (cleaned.includes('hey access') || cleaned.includes('hello access')) {
            speak("Yes, I'm here.");
            return;
        }

        // Navigation commands
        if (cleaned.includes('submit review') || cleaned.includes('post review')) {
            if (canSubmit) {
                speak('Submitting your review');
                const form = formRef.current;
                if (form) {
                    const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
                    form.dispatchEvent(submitEvent);
                }
            } else {
                speak('Please complete all ratings and write a review before submitting');
            }
            return;
        }

        if (cleaned.includes('cancel') || cleaned.includes('go back')) {
            speak('Canceling review');
            router.back();
            return;
        }

        // Rating commands - e.g., "rate vision 5 stars"
        const ratingMatch = cleaned.match(/rate\s+(\w+)\s+(\d+)\s*stars?/);
        if (ratingMatch) {
            const categoryName = ratingMatch[1];
            const rating = parseInt(ratingMatch[2]);
            if (rating >= 1 && rating <= 5) {
                const categoryMap: Record<string, CategoryId> = {
                    vision: 'vision',
                    hearing: 'hearing',
                    speech: 'speech',
                    motor: 'motor',
                    cognitive: 'cognitive'
                };
                const categoryId = categoryMap[categoryName];
                if (categoryId) {
                    setRatings((prev) => ({ ...prev, [categoryId]: rating }));
                    speak(`${categoryName} rating set to ${rating} stars`);
                    return;
                }
            }
        }

        // Simple rating - e.g., "vision 5" or "set vision to 5"
        const simpleRatingMatch = cleaned.match(/(vision|hearing|speech|motor|cognitive)\s+(?:to\s+)?(\d+)/);
        if (simpleRatingMatch) {
            const categoryName = simpleRatingMatch[1] as CategoryId;
            const rating = parseInt(simpleRatingMatch[2]);
            if (rating >= 1 && rating <= 5 && CATEGORY_CONFIG.some(c => c.id === categoryName)) {
                setRatings((prev) => ({ ...prev, [categoryName]: rating }));
                speak(`${categoryName} rating set to ${rating} stars`);
                return;
            }
        }

        // Text size commands
        if (cleaned.includes('larger') || cleaned.includes('increase') || cleaned.includes('bigger')) {
            if (textSize === 'normal') setTextSize('large');
            else if (textSize === 'large') setTextSize('xl');
            speak('Text size increased');
            return;
        }

        if (cleaned.includes('smaller') || cleaned.includes('decrease')) {
            if (textSize === 'xl') setTextSize('large');
            else if (textSize === 'large') setTextSize('normal');
            speak('Text size decreased');
            return;
        }

        // Stop listening
        if (cleaned.includes('stop listening') || cleaned.includes('turn off')) {
            stopListening();
            speak('Voice control turned off');
            return;
        }

        speak("I didn't catch that. Try commands like 'submit review', 'rate vision 5 stars', or 'cancel'.");
    };

    // Start Voice Listening (Deepgram)
    const startListening = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const deepgramApiKey = process.env.NEXT_PUBLIC_DEEPGRAM_API_KEY;
            if (!deepgramApiKey) {
                console.warn('Deepgram API key not found, using browser speech recognition');
                // Fallback to browser speech recognition
                if (browserSupportsSpeechRecognition) {
                    SpeechRecognition.startListening({ continuous: true });
                    setIsListening(true);
                    setVoiceFeedback("Listening… Say 'Hey Access'");
                    speak("Voice control activated. I'm listening.");
                } else {
                    setVoiceFeedback('Voice recognition not supported in this browser');
                    speak('Voice recognition is not supported in this browser');
                }
                return;
            }

            const socket = new WebSocket(
                'wss://api.deepgram.com/v1/listen?model=nova-2&language=en-US&smart_format=true',
                ['token', deepgramApiKey]
            );

            socket.onopen = () => {
                const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
                mediaRecorderRef.current = mediaRecorder;

                mediaRecorder.ondataavailable = (event) => {
                    if (event.data.size > 0 && socket.readyState === WebSocket.OPEN) {
                        socket.send(event.data);
                    }
                };

                mediaRecorder.start(250);
                setIsListening(true);
                setVoiceFeedback("Listening… Say 'Hey Access'");
                speak("Voice control activated. I'm listening.");
            };

            socket.onmessage = (message) => {
                try {
                    const data = JSON.parse(message.data);
                    if (data.type === 'Results' && data.is_final) {
                        const transcript = data.channel?.alternatives?.[0]?.transcript || '';
                        const cleaned = transcript
                            .toLowerCase()
                            .replace(/[^\w\s]/g, '')
                            .replace(/\s+/g, ' ')
                            .trim();

                        if (cleaned.length > 0) {
                            setVoiceFeedback(`Heard: "${cleaned}"`);
                            setTimeout(() => setVoiceFeedback(''), 4000);
                            handleVoiceCommand(cleaned);
                        }
                    }
                } catch (e) {
                    console.error('Invalid socket message', e);
                }
            };

            socket.onerror = (err) => {
                console.error('Deepgram error:', err);
                setVoiceFeedback('Voice error – try again');
                stopListening();
            };

            socketRef.current = socket;
        } catch (err) {
            console.error('Mic access denied:', err);
            setVoiceFeedback('Please allow microphone access');
            speak('Please allow microphone access');
        }
    };

    // Stop Listening
    const stopListening = useCallback(() => {
        try {
            mediaRecorderRef.current?.stop();
        } catch {
            // Ignore errors
        }
        streamRef.current?.getTracks().forEach((track) => track.stop());
        socketRef.current?.close();
        if (browserSupportsSpeechRecognition) {
            SpeechRecognition.stopListening();
        }
        mediaRecorderRef.current = null;
        streamRef.current = null;
        socketRef.current = null;
        setIsListening(false);
        setVoiceFeedback('');
    }, [browserSupportsSpeechRecognition]);

    // Toggle Listening
    const toggleListening = () => {
        if (isListening) {
            stopListening();
            speak('Voice control turned off');
        } else {
            startListening();
        }
    };

    // Note: React Speech Recognition commands are handled via handleVoiceCommand
    // when Deepgram is not available, the browser's speech recognition will be used

    // Apply text size to root element
    useEffect(() => {
        const root = document.documentElement;
        root.classList.remove('text-base', 'text-lg', 'text-xl');
        if (textSize === 'normal') root.classList.add('text-base');
        if (textSize === 'large') root.classList.add('text-lg');
        if (textSize === 'xl') root.classList.add('text-xl');
    }, [textSize]);

    const handleCancel = useCallback(() => {
        if (router) {
            router.back();
        }
    }, [router]);

    // Focus management for form
    useEffect(() => {
        if (!formRef.current) return;

        const focusable = formRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );

        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                handleCancel();
            }
            if (e.key === 'Tab') {
                if (document.activeElement === last && !e.shiftKey) {
                    e.preventDefault();
                    first.focus();
                } else if (document.activeElement === first && e.shiftKey) {
                    e.preventDefault();
                    last.focus();
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [game, handleCancel]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopListening();
            if (typeof window !== 'undefined') {
                window.speechSynthesis.cancel();
            }
        };
    }, [stopListening]);

    useEffect(() => {
        const fetchGame = async () => {
            if (!gameId) return;

            try {
                setLoading(true);
                setFetchError(null);
                const response = await fetch(`/api/games/${gameId}`);
                if (!response.ok) {
                    throw new Error(response.status === 404
                        ? 'Game not found'
                        : 'Unable to load game details');
                }
                const data = await response.json();
                setGame({
                    title: data.title,
                    developer: data.developer,
                    thumbnail: data.thumbnail,
                    overall_rating: data.overall_rating
                });
            } catch (error) {
                setFetchError(error instanceof Error ? error.message : 'Failed to load game');
            } finally {
                setLoading(false);
            }
        };

        fetchGame();
    }, [gameId]);

    const allRatingsSelected = useMemo(() => {
        return CATEGORY_CONFIG.every(({ id }) => ratings[id] > 0);
    }, [ratings]);

    const reviewIsLongEnough = reviewText.trim().length >= MIN_REVIEW_LENGTH;

    const canSubmit = allRatingsSelected && reviewIsLongEnough && !submitting;

    const handleStarSelect = (categoryId: CategoryId, value: number) => {
        setRatings((prev) => ({ ...prev, [categoryId]: value }));
        speak(`${CATEGORY_CONFIG.find(c => c.id === categoryId)?.label} rating set to ${value} stars`);
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!gameId || !canSubmit) {
            return;
        }

        try {
            setSubmitting(true);
            setSubmitError(null);
            const response = await fetch(`/api/games/${gameId}/review`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    reviewText: reviewText.trim(),
                    userId: FALLBACK_USER_ID,
                    visionRating: ratings.vision,
                    hearingRating: ratings.hearing,
                    speechRating: ratings.speech,
                    motorRating: ratings.motor,
                    cognitiveRating: ratings.cognitive
                })
            });

            if (!response.ok) {
                const errorBody = await response.json().catch(() => null);
                throw new Error(errorBody?.error || 'Failed to submit review');
            }

            speak('Review submitted successfully');
            router.push(`/games/${gameId}`);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to submit review';
            setSubmitError(errorMessage);
            speak(`Error: ${errorMessage}`);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <main className={styles.main} id="main-content" ref={mainContentRef}>
                <div className={styles.container}>
                    <div className={styles.loading}>Loading review form…</div>
                </div>
            </main>
        );
    }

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

    const thumbnailSrc = (() => {
        const source = game.thumbnail?.trim();
        if (!source) return '/default.png';
        if (source.startsWith('http://') || source.startsWith('https://')) {
            return source;
        }
        return source.startsWith('/') ? source : `/${source}`;
    })();

    return (
        <>
            {/* Skip to Main Content Link */}
            <a
                href="#main-content"
                className={styles.skipLink}
                aria-label="Skip to main content"
            >
                Skip to main content
            </a>

            {/* Text Size Controls */}
            <div className={styles.textSizeControls}>
                <span className={styles.textSizeLabel}>Text Size:</span>
                <div className={styles.textSizeButtons}>
                    <button
                        onClick={() => setTextSize('normal')}
                        aria-label="Normal text size"
                        aria-pressed={textSize === 'normal'}
                        className={`${styles.textSizeButton} ${textSize === 'normal' ? styles.textSizeActive : ''}`}
                    >
                        A
                    </button>
                    <button
                        onClick={() => setTextSize('large')}
                        aria-label="Large text size"
                        aria-pressed={textSize === 'large'}
                        className={`${styles.textSizeButton} ${styles.textSizeLarge} ${textSize === 'large' ? styles.textSizeActive : ''}`}
                    >
                        A
                    </button>
                    <button
                        onClick={() => setTextSize('xl')}
                        aria-label="Extra large text size"
                        aria-pressed={textSize === 'xl'}
                        className={`${styles.textSizeButton} ${styles.textSizeXL} ${textSize === 'xl' ? styles.textSizeActive : ''}`}
                    >
                        A
                    </button>
                </div>
            </div>

            <main className={styles.main} id="main-content" ref={mainContentRef}>
                <div className={styles.container}>
                    <section className={styles.headerCard}>
                        <Image
                            src={thumbnailSrc}
                            alt={`${game.title} cover art`}
                            width={64}
                            height={64}
                            className={styles.avatar}
                        />
                        <div className={styles.headerContent}>
                            <p className={styles.subtitle}>Write your public review</p>
                            <h1 className={styles.title}>{game.title}</h1>
                            <p className={styles.subtitle}>
                                {game.developer} · Overall rating {game.overall_rating ?? '—'}
                            </p>
                        </div>
                    </section>

                    <form
                        ref={formRef}
                        className={styles.formCard}
                        onSubmit={handleSubmit}
                        aria-label="Review submission form"
                    >
                        <div className={styles.formHeading}>
                            <h2>Project ratings</h2>
                            <p>Select a star rating for each accessibility area below.</p>
                        </div>

                        <div className={styles.ratingsGrid}>
                            {CATEGORY_CONFIG.map(({ id, label }) => (
                                <div key={id} className={styles.ratingRow}>
                                    <span className={styles.ratingLabel} id={`label-${id}`}>
                                        {label}
                                    </span>
                                    <div
                                        className={styles.stars}
                                        role="group"
                                        aria-labelledby={`label-${id}`}
                                        aria-label={`${label} rating`}
                                    >
                                        {[1, 2, 3, 4, 5].map((value) => {
                                            const isActive = value <= ratings[id];
                                            return (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    aria-label={`${label} rating ${value} ${value === 1 ? 'star' : 'stars'}`}
                                                    aria-pressed={isActive}
                                                    className={`${styles.starButton} ${isActive ? styles.activeStar : ''}`}
                                                    onClick={() => handleStarSelect(id, value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' || e.key === ' ') {
                                                            e.preventDefault();
                                                            handleStarSelect(id, value);
                                                        }
                                                    }}
                                                >
                                                    {isActive ? '★' : '☆'}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className={styles.reviewField}>
                            <label htmlFor="reviewText" id="review-label">
                                Write your review
                            </label>
                            <textarea
                                id="reviewText"
                                name="reviewText"
                                className={styles.textarea}
                                placeholder="Share your thoughts and experiences with this game."
                                maxLength={MAX_REVIEW_LENGTH}
                                minLength={MIN_REVIEW_LENGTH}
                                value={reviewText}
                                onChange={(event) => setReviewText(event.target.value)}
                                aria-labelledby="review-label"
                                aria-describedby="review-help"
                                aria-required="true"
                                required
                            />
                            <div className={styles.helperText} id="review-help">
                                <span>Write at least {MIN_REVIEW_LENGTH} characters.</span>
                                <span>{reviewText.length}/{MAX_REVIEW_LENGTH}</span>
                            </div>
                        </div>

                        {submitError && (
                            <div
                                className={`${styles.feedback} ${styles.errorText}`}
                                role="alert"
                                aria-live="assertive"
                            >
                                {submitError}
                            </div>
                        )}

                        <div className={styles.actions}>
                            <button
                                type="button"
                                className={`${styles.button} ${styles.cancelButton}`}
                                onClick={handleCancel}
                                disabled={submitting}
                                aria-label="Cancel and go back"
                            >
                                Cancel
                            </button>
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

            {/* Voice Control UI */}
            <div className={styles.voiceControlContainer}>
                {voiceFeedback && (
                    <div className={styles.voiceFeedback} role="status" aria-live="polite">
                        {voiceFeedback}
                    </div>
                )}
                <button
                    onClick={toggleListening}
                    aria-label={isListening ? 'Stop voice control' : 'Start voice control'}
                    className={`${styles.voiceButton} ${isListening ? styles.voiceButtonActive : ''}`}
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={styles.voiceIcon}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                        />
                    </svg>
                </button>
                <p className={styles.voiceHint}>Say &quot;Hey Access&quot;</p>
            </div>
        </>
    );
}
