/**
 * Custom hook for voice commands on Review Page
 * 
 * Handles comprehensive voice control for review submission form including:
 * - Setting ratings for accessibility categories
 * - Form submission and navigation
 * - Text size adjustment
 * - Focus management
 * - Deepgram + browser speech recognition fallback
 */

import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

/**
 * Configuration for accessibility rating categories
 */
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

/**
 * Props for useVoiceCommands hook
 */
interface UseVoiceCommandsProps {
    /** Current ratings state */
    ratings: RatingsState;
    /** Function to update ratings */
    setRatings: React.Dispatch<React.SetStateAction<RatingsState>>;
    /** Current review text */
    reviewText: string;
    /** Whether form is submitting */
    submitting: boolean;
    /** Current text size setting */
    textSize: 'normal' | 'large' | 'xl';
    /** Function to update text size */
    setTextSize: React.Dispatch<React.SetStateAction<'normal' | 'large' | 'xl'>>;
    /** Ref to form element for programmatic submission */
    formRef: React.RefObject<HTMLFormElement | null>;
}

/**
 * Custom hook for voice command recognition on review page
 * 
 * @param props - Voice command configuration and callbacks
 * @returns Voice recognition state and control functions
 */
export function useVoiceCommands({
    ratings,
    setRatings,
    reviewText,
    submitting,
    textSize,
    setTextSize,
    formRef
}: UseVoiceCommandsProps) {
    const router = useRouter();

    // ============================================================================
    // Voice Control State
    // ============================================================================
    const [isListening, setIsListening] = useState(false);
    const [voiceFeedback, setVoiceFeedback] = useState('');
    const socketRef = useRef<WebSocket | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    // ============================================================================
    // Browser Speech Recognition (Fallback)
    // ============================================================================
    const { 
        browserSupportsSpeechRecognition,
        transcript,
        listening: browserListening,
        resetTranscript
    } = useSpeechRecognition();

    // ============================================================================
    // Text-to-Speech Utility
    // ============================================================================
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

    // ============================================================================
    // Stop Listening Function
    // ============================================================================
    /**
     * Stop Voice Listening
     * Cleans up all voice recognition resources
     */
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

    // ============================================================================
    // Category and Number Mappings (memoized to avoid recreating on each render)
    // ============================================================================
    const categoryMap = useMemo<Record<string, CategoryId>>(() => ({
        vision: 'vision',
        visual: 'vision',
        seeing: 'vision',
        sight: 'vision',
        hearing: 'hearing',
        audio: 'hearing',
        sound: 'hearing',
        speech: 'speech',
        talking: 'speech',
        voice: 'speech',
        motor: 'motor',
        mobility: 'motor',
        movement: 'motor',
        physical: 'motor',
        cognitive: 'cognitive',
        cognition: 'cognitive',
        thinking: 'cognitive',
        mental: 'cognitive'
    }), []);

    const wordNumbers = useMemo<Record<string, number>>(() => ({
        one: 1, two: 2, three: 3, four: 4, five: 5,
        '1': 1, '2': 2, '3': 3, '4': 4, '5': 5
    }), []);

    // ============================================================================
    // Voice Command Handler
    // ============================================================================
    /**
     * Voice Command Handler
     * Processes voice commands from Deepgram or browser speech recognition
     */
    const handleVoiceCommand = useCallback((command: string) => {
        console.log('Command received:', command);
        
        const cleaned = command.toLowerCase().trim().replace(/\s+/g, ' ');
        const cleanedNoPunct = cleaned.replace(/[^\w\s]/g, ' ');

        // Wake phrase
        if (cleaned.includes('hey access') || cleaned.includes('hello access')) {
            speak("Yes, I'm here. How can I help?");
            return;
        }

        // Navigation - Cancel/Back
        if (cleaned.includes('cancel') || cleanedNoPunct.includes('cancel') ||
            cleaned.includes('go back') || cleanedNoPunct.includes('go back') ||
            (cleaned.includes('back') && !cleaned.includes('games')) || 
            cleaned.includes('return') || cleaned === 'exit' || 
            cleaned.includes('exit review') || cleanedNoPunct.includes('exit review')) {
            console.log('Executing cancel command');
            speak('Canceling review');
            router.back();
            return;
        }

        // Navigation - Go to Games
        if (cleaned.includes('go to games') || cleaned.includes('back to games') || 
            cleaned.includes('games page') || cleaned.includes('return to games') ||
            cleaned.includes('go to game') || cleaned.includes('games list')) {
            speak('Going back to games page');
            router.push('/games');
            return;
        }

        // Form Submission
        if (cleaned.includes('submit review') || cleanedNoPunct.includes('submit review') ||
            cleaned.includes('post review') || cleanedNoPunct.includes('post review') ||
            cleaned === 'submit' || cleanedNoPunct === 'submit' ||
            cleaned.includes('send review') || cleanedNoPunct.includes('send review') ||
            cleaned === 'post' || cleanedNoPunct === 'post' ||
            cleaned.includes('submit the review') || cleanedNoPunct.includes('submit the review')) {
            console.log('Executing submit command');
            const allRatingsSelected = CATEGORY_CONFIG.every(({ id }) => ratings[id] > 0);
            const reviewIsLongEnough = reviewText.trim().length >= MIN_REVIEW_LENGTH;
            const canSubmitNow = allRatingsSelected && reviewIsLongEnough && !submitting;
            
            if (canSubmitNow) {
                speak('Submitting your review');
                const form = formRef.current;
                if (form) {
                    const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
                    form.dispatchEvent(submitEvent);
                }
            } else {
                const missingRatings = CATEGORY_CONFIG.filter(({ id }) => ratings[id] === 0);
                const missingText = missingRatings.map(c => c.label.toLowerCase()).join(', ');
                const needsReview = !reviewIsLongEnough;
                
                let message = 'Please complete ';
                if (missingRatings.length > 0) {
                    message += `ratings for ${missingText}`;
                    if (needsReview) message += ' and write a review';
                } else if (needsReview) {
                    message += 'write a review';
                }
                message += ' before submitting';
                speak(message);
            }
            return;
        }

        // Form Status Check
        if (cleaned.includes('check status') || cleaned.includes('form status') || 
            cleaned.includes("what's missing") || cleaned.includes('what is missing') ||
            cleaned.includes('status') || cleaned.includes('check form')) {
            const missingRatings = CATEGORY_CONFIG.filter(({ id }) => ratings[id] === 0);
            const reviewIsLongEnough = reviewText.trim().length >= MIN_REVIEW_LENGTH;
            
            if (missingRatings.length === 0 && reviewIsLongEnough) {
                speak('Form is complete. You can submit your review.');
            } else {
                let message = 'Still need to complete ';
                if (missingRatings.length > 0) {
                    const missingText = missingRatings.map(c => c.label.toLowerCase()).join(', ');
                    message += `ratings for ${missingText}`;
                    if (!reviewIsLongEnough) {
                        message += ' and write a review';
                    }
                } else if (!reviewIsLongEnough) {
                    message += 'write a review';
                }
                speak(message);
            }
            return;
        }

        // Focus Navigation
        if (cleaned.includes('focus ratings') || cleaned.includes('go to ratings') ||
            cleaned.includes('focus on ratings')) {
            const firstRatingRow = document.querySelector(`[id^="label-"]`);
            if (firstRatingRow) {
                (firstRatingRow as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
                speak('Focused on ratings section');
            }
            return;
        }

        if (cleaned.includes('focus review') || cleaned.includes('go to review') ||
            cleaned.includes('focus text') || cleaned.includes('focus textarea') ||
            cleaned.includes('focus on review')) {
            const textarea = document.getElementById('reviewText');
            if (textarea) {
                textarea.focus();
                textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
                speak('Focused on review text area');
            }
            return;
        }

        // Rating Commands - Pattern Matching
        // Pattern 1: "rate [category] [number] stars" or "give [category] [number] stars"
        const ratePattern1 = cleaned.match(/(?:rate|give)\s+(\w+)\s+(?:(\d+)|(one|two|three|four|five))\s*stars?/);
        const ratePattern2 = cleanedNoPunct.match(/(?:rate|give)\s+(\w+)\s+(?:(\d+)|(one|two|three|four|five))\s*stars?/);
        const ratePattern = ratePattern1 || ratePattern2;
        
        if (ratePattern) {
            const categoryName = ratePattern[1];
            const ratingStr = ratePattern[2] || ratePattern[3];
            const rating = wordNumbers[ratingStr?.toLowerCase() || ''];
            
            if (rating && rating >= 1 && rating <= 5) {
                const categoryId = categoryMap[categoryName];
                if (categoryId) {
                    console.log('Setting rating:', categoryId, rating);
                    setRatings((prev: RatingsState) => ({ ...prev, [categoryId]: rating }));
                    speak(`${categoryName} rating set to ${rating} stars`);
                    return;
                }
            }
        }

        // Pattern 2: "[category] [number]" or "[category] rating [number]"
        const simplePattern1 = cleaned.match(/(\w+)\s+(?:rating\s+)?(?:(\d+)|(one|two|three|four|five))(?:\s*stars?)?/);
        const simplePattern2 = cleanedNoPunct.match(/(\w+)\s+(?:rating\s+)?(?:(\d+)|(one|two|three|four|five))(?:\s*stars?)?/);
        const simplePattern = simplePattern1 || simplePattern2;
        
        if (simplePattern) {
            const categoryName = simplePattern[1];
            const ratingStr = simplePattern[2] || simplePattern[3];
            const rating = wordNumbers[ratingStr?.toLowerCase() || ''];
            
            if (rating && rating >= 1 && rating <= 5) {
                const categoryId = categoryMap[categoryName];
                if (categoryId) {
                    console.log('Setting rating:', categoryId, rating);
                    setRatings((prev: RatingsState) => ({ ...prev, [categoryId]: rating }));
                    speak(`${categoryName} rating set to ${rating} stars`);
                    return;
                }
            }
        }

        // Pattern 3: "set [category] rating [number]" or "set [category] to [number]"
        const setPattern1 = cleaned.match(/set\s+(\w+)\s+(?:rating\s+)?(?:to\s+)?(?:(\d+)|(one|two|three|four|five))(?:\s*stars?)?/);
        const setPattern2 = cleanedNoPunct.match(/set\s+(\w+)\s+(?:rating\s+)?(?:to\s+)?(?:(\d+)|(one|two|three|four|five))(?:\s*stars?)?/);
        const setPattern = setPattern1 || setPattern2;
        
        if (setPattern) {
            const categoryName = setPattern[1];
            const ratingStr = setPattern[2] || setPattern[3];
            const rating = wordNumbers[ratingStr?.toLowerCase() || ''];
            
            if (rating && rating >= 1 && rating <= 5) {
                const categoryId = categoryMap[categoryName];
                if (categoryId) {
                    console.log('Setting rating:', categoryId, rating);
                    setRatings((prev: RatingsState) => ({ ...prev, [categoryId]: rating }));
                    speak(`${categoryName} rating set to ${rating} stars`);
                    return;
                }
            }
        }

        // Pattern 4: Direct category + number
        const directPattern1 = cleaned.match(/^(vision|hearing|speech|motor|cognitive)\s+(?:(\d+)|(one|two|three|four|five))(?:\s*stars?)?/);
        const directPattern2 = cleanedNoPunct.match(/^(vision|hearing|speech|motor|cognitive)\s+(?:(\d+)|(one|two|three|four|five))(?:\s*stars?)?/);
        const directPattern = directPattern1 || directPattern2;
        
        if (directPattern) {
            const categoryName = directPattern[1] as CategoryId;
            const ratingStr = directPattern[2] || directPattern[3];
            const rating = wordNumbers[ratingStr?.toLowerCase() || ''];
            
            if (rating && rating >= 1 && rating <= 5) {
                console.log('Setting rating:', categoryName, rating);
                setRatings((prev) => ({ ...prev, [categoryName]: rating }));
                speak(`${categoryName} rating set to ${rating} stars`);
                return;
            }
        }

        // Clear Ratings Commands
        if (cleaned.includes('clear all ratings') || cleanedNoPunct.includes('clear all ratings') ||
            cleaned.includes('clear ratings') || cleanedNoPunct.includes('clear ratings') ||
            cleaned.includes('reset all ratings') || cleanedNoPunct.includes('reset all ratings') ||
            cleaned.includes('reset ratings') || cleanedNoPunct.includes('reset ratings') ||
            cleaned.includes('clear all') || cleanedNoPunct.includes('clear all')) {
            console.log('Executing clear all ratings command');
            setRatings(INITIAL_RATINGS);
            speak('All ratings cleared');
            return;
        }

        // Clear specific category
        const clearCategoryPattern1 = cleaned.match(/(?:clear|reset)\s+(\w+)(?:\s+rating)?/);
        const clearCategoryPattern2 = cleanedNoPunct.match(/(?:clear|reset)\s+(\w+)(?:\s+rating)?/);
        const clearCategoryPattern = clearCategoryPattern1 || clearCategoryPattern2;
        
        if (clearCategoryPattern) {
            const categoryName = clearCategoryPattern[1];
            const categoryId = categoryMap[categoryName];
            
            if (categoryName !== 'all' && categoryId) {
                console.log('Clearing rating for:', categoryId);
                setRatings((prev) => ({ ...prev, [categoryId]: 0 }));
                speak(`${categoryName} rating cleared`);
                return;
            }
        }

        // Text Size Commands
        if (cleaned.includes('larger') || cleaned.includes('increase text') || 
            cleaned.includes('bigger text') || cleaned.includes('make text bigger') ||
            cleaned.includes('increase font') || cleaned.includes('bigger font')) {
            if (textSize === 'normal') {
                setTextSize('large');
                speak('Text size increased to large');
            } else if (textSize === 'large') {
                setTextSize('xl');
                speak('Text size increased to extra large');
            } else {
                speak('Text size is already at maximum');
            }
            return;
        }

        if (cleaned.includes('smaller') || cleaned.includes('decrease text') ||
            cleaned.includes('make text smaller') || cleaned.includes('decrease font') ||
            cleaned.includes('smaller font')) {
            if (textSize === 'xl') {
                setTextSize('large');
                speak('Text size decreased to large');
            } else if (textSize === 'large') {
                setTextSize('normal');
                speak('Text size decreased to normal');
            } else {
                speak('Text size is already at minimum');
            }
            return;
        }

        // Stop Listening
        if (cleaned.includes('stop listening') || cleaned.includes('turn off') || 
            cleaned.includes('stop voice') || cleaned.includes('disable voice') ||
            cleaned.includes('turn off voice')) {
            stopListening();
            speak('Voice control turned off');
            return;
        }

        // Help Command
        if (cleaned.includes('help') || cleaned.includes('what can i say') ||
            cleaned.includes('commands') || cleaned.includes('what commands')) {
            speak('You can say: rate vision 5 stars, submit review, go to games, check status, focus review, or cancel');
            return;
        }

        // Unknown Command
        console.log('No command matched for:', cleaned);
        speak("I didn't catch that. Try saying 'set vision rating 3', 'rate vision 5 stars', 'submit review', 'cancel', or 'help' for more commands.");
    }, [ratings, reviewText, submitting, textSize, router, stopListening, setRatings, setTextSize, formRef, speak, categoryMap, wordNumbers]);

    // ============================================================================
    // Process Browser Transcript
    // ============================================================================
    useEffect(() => {
        if (browserListening && transcript && transcript.trim().length > 0) {
            const cleaned = transcript
                .toLowerCase()
                .replace(/\s+/g, ' ')
                .trim();
            
            if (cleaned.length > 0) {
                console.log('Browser transcript (raw):', transcript);
                console.log('Browser transcript (cleaned):', cleaned);
                
                // Use setTimeout to avoid setState in effect
                setTimeout(() => {
                    setVoiceFeedback(`Heard: "${cleaned}"`);
                    setTimeout(() => setVoiceFeedback(''), 4000);
                }, 0);
                
                const processTimeout = setTimeout(() => {
                    handleVoiceCommand(cleaned);
                    if (resetTranscript) {
                        setTimeout(() => resetTranscript(), 500);
                    }
                }, 300);
                
                return () => clearTimeout(processTimeout);
            }
        }
    }, [transcript, browserListening, resetTranscript, handleVoiceCommand]);

    // ============================================================================
    // Start Voice Listening (Deepgram)
    // ============================================================================
    /**
     * Start Voice Listening
     * Initiates voice recognition using Deepgram or browser fallback
     */
    const startListening = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const deepgramApiKey = process.env.NEXT_PUBLIC_DEEPGRAM_API_KEY;
            
            if (!deepgramApiKey) {
                console.warn('Deepgram API key not found, using browser speech recognition');
                
                if (browserSupportsSpeechRecognition) {
                    try {
                        SpeechRecognition.startListening({ 
                            continuous: true,
                            interimResults: true
                        });
                        setIsListening(true);
                        setVoiceFeedback("Listening… Say 'Hey Access'");
                        speak("Voice control activated. I'm listening.");
                    } catch (error) {
                        console.error('Failed to start browser speech recognition:', error);
                        setVoiceFeedback('Failed to start voice recognition');
                        speak('Failed to start voice recognition');
                    }
                } else {
                    setVoiceFeedback('Voice recognition not supported in this browser');
                    speak('Voice recognition is not supported in this browser');
                }
                return;
            }

            // Deepgram WebSocket Connection
            const socket = new WebSocket(
                'wss://api.deepgram.com/v1/listen?model=nova-2&language=en-US&smart_format=true&interim_results=true',
                ['token', deepgramApiKey]
            );

            socket.onopen = () => {
                let mimeType = 'audio/webm';
                if (!MediaRecorder.isTypeSupported('audio/webm')) {
                    if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
                        mimeType = 'audio/webm;codecs=opus';
                    } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
                        mimeType = 'audio/ogg;codecs=opus';
                    } else {
                        mimeType = '';
                    }
                }
                
                const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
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
                    console.log('Deepgram message:', data);
                    
                    if (data.type === 'Results') {
                        const transcript = data.channel?.alternatives?.[0]?.transcript || '';
                        
                        if (transcript && transcript.trim().length > 0) {
                            const cleaned = transcript
                                .toLowerCase()
                                .replace(/\s+/g, ' ')
                                .trim();

                            if (cleaned.length > 0) {
                                if (!data.is_final) {
                                    setVoiceFeedback(`Listening: "${cleaned}"...`);
                                } else {
                                    console.log('Deepgram final transcript:', cleaned);
                                    setVoiceFeedback(`Heard: "${cleaned}"`);
                                    setTimeout(() => setVoiceFeedback(''), 4000);
                                    
                                    setTimeout(() => {
                                        handleVoiceCommand(cleaned);
                                    }, 100);
                                }
                            }
                        }
                    } else if (data.type === 'Metadata') {
                        console.log('Deepgram metadata:', data);
                    } else if (data.type === 'Error') {
                        console.error('Deepgram error:', data);
                        setVoiceFeedback('Voice recognition error');
                    }
                } catch (e) {
                    console.error('Invalid socket message', e, message.data);
                }
            };

            socket.onerror = (err) => {
                console.error('Deepgram WebSocket error:', err);
                setVoiceFeedback('Voice error – try again');
                stopListening();
            };

            socket.onclose = (event) => {
                console.log('Deepgram WebSocket closed:', event.code, event.reason);
                if (isListening) {
                    setVoiceFeedback('Connection closed – click to restart');
                    setIsListening(false);
                }
            };

            socketRef.current = socket;
        } catch (err) {
            console.error('Mic access denied:', err);
            setVoiceFeedback('Please allow microphone access');
            speak('Please allow microphone access');
        }
    }, [browserSupportsSpeechRecognition, stopListening, handleVoiceCommand, speak, isListening]);

    /**
     * Toggle Voice Listening
     */
    const toggleListening = useCallback(() => {
        if (isListening) {
            stopListening();
            speak('Voice control turned off');
        } else {
            startListening();
        }
    }, [isListening, stopListening, startListening, speak]);

    // ============================================================================
    // Cleanup on Unmount
    // ============================================================================
    useEffect(() => {
        return () => {
            stopListening();
            if (typeof window !== 'undefined') {
                window.speechSynthesis.cancel();
            }
        };
    }, [stopListening]);

    return {
        isListening,
        voiceFeedback,
        toggleListening,
        browserSupportsSpeechRecognition,
        speak
    };
}

