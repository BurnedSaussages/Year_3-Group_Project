'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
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

            router.push(`/games/${gameId}`);
        } catch (error) {
            setSubmitError(error instanceof Error ? error.message : 'Failed to submit review');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCancel = () => {
        if (router) {
            router.back();
        }
    };

    if (loading) {
        return (
            <main className={styles.main}>
                <div className={styles.container}>
                    <div className={styles.loading}>Loading review form…</div>
                </div>
            </main>
        );
    }

    if (fetchError || !game) {
        return (
            <main className={styles.main}>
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
        <main className={styles.main}>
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

                <form className={styles.formCard} onSubmit={handleSubmit}>
                    <div className={styles.formHeading}>
                        <h2>Project ratings</h2>
                        <p>Select a star rating for each accessibility area below.</p>
                    </div>

                    <div className={styles.ratingsGrid}>
                        {CATEGORY_CONFIG.map(({ id, label }) => (
                            <div key={id} className={styles.ratingRow}>
                                <span className={styles.ratingLabel}>{label}</span>
                                <div className={styles.stars} role="group" aria-label={`${label} rating`}>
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
                        <label htmlFor="reviewText">Write your review</label>
                        <textarea
                            id="reviewText"
                            name="reviewText"
                            className={styles.textarea}
                            placeholder="Share your thoughts about the game."
                            maxLength={MAX_REVIEW_LENGTH}
                            minLength={MIN_REVIEW_LENGTH}
                            value={reviewText}
                            onChange={(event) => setReviewText(event.target.value)}
                            required
                        />
                        <div className={styles.helperText}>
                            <span>Write at least {MIN_REVIEW_LENGTH} characters.</span>
                            <span>{reviewText.length}/{MAX_REVIEW_LENGTH}</span>
                        </div>
                    </div>

                    <div className={`${styles.feedback} ${submitError ? styles.errorText : ''}`.trim()}>
                        {submitError}
                    </div>

                    <div className={styles.actions}>
                        <button
                            type="button"
                            className={`${styles.button} ${styles.cancelButton}`}
                            onClick={handleCancel}
                            disabled={submitting}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className={`${styles.button} ${styles.submitButton}`}
                            disabled={!canSubmit}
                        >
                            {submitting ? 'Submitting…' : 'Submit review'}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}

