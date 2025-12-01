'use client'

import { updateGame, deleteGame } from '@/app/lib/game-actions'
import { useState, useEffect, JSX, useRef } from 'react'
import GameForm, { GameFormHandle } from '@/components/admin/GameForm'
import SuccessPopup from '@/components/admin/SuccessPopup'
import { useRouter } from 'next/navigation'
import { GameDetails } from '@/app/lib/definitions'
import styles from '../../styles/admin-game-form.module.css'
import {useVoiceCommands} from "@/components/admin/useVoiceCommands";

interface EditGameProps {
    game: GameDetails
    categories: Array<{category_id: number, name: string}>
    tags: Array<{tag_id: number, name: string}>
    selectedCategories: number[]
    selectedTags: number[]
}

export default function EditGame({ game, categories, tags, selectedCategories, selectedTags }: EditGameProps): JSX.Element {
    const [showSuccess, setShowSuccess] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const formRef = useRef<GameFormHandle>(null)
    const router = useRouter()

    useVoiceCommands()

    useEffect(() => {
        if (showSuccess) {
            const timer = setTimeout(() => {
                setShowSuccess(false)
                router.push(`/admin/games/${game.game_id}`)
            }, 2000)
            return () => clearTimeout(timer)
        }
    }, [showSuccess, router, game.game_id])

    async function handleSubmit(formData: FormData) {
        try {
            formData.append('game_id', game.game_id.toString())
            await updateGame(formData)
            setShowSuccess(true)
        } catch (error) {
            console.error('Form submission error:', error)
        }
    }

    async function handleDelete() {
        try {
            await deleteGame(game.game_id)
            // Redirect to games list after deletion
            router.push('/admin/games')
        } catch (error) {
            console.error('Delete error:', error)
            alert('Failed to delete game. Please try again.')
        }
    }

    const gameData = {
        title: game.title,
        developer: game.developer,
        description: game.description,
        date_released: new Date(game.date_released).toISOString().split('T')[0],
        apple_link: game.apple_link || '',
        google_link: game.google_link || '',
        thumbnail: game.thumbnail,
        selectedCategories: selectedCategories,
        selectedTags: selectedTags,
        has_vision_support: game.vision_accessible,
        has_hearing_support: game.hearing_accessible,
        has_speech_support: game.speech_accessible,
        has_motor_support: game.motor_accessible,
        has_cognitive_support: game.cognitive_accessible,
    }

    return (
        <>
            {showSuccess && <SuccessPopup message="Game successfully updated!" />}

            {/* Delete button */}
            <div className={styles.deleteButtonWrapper}>
                {!showDeleteConfirm ? (
                    <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(true)}
                        className={styles.deleteButton}
                        aria-label="Delete this game"
                    >
                        Delete Game
                    </button>
                ) : (
                    <div className={styles.deleteConfirm} aria-live="assertive" role="alert">
                        <p className={styles.deleteWarning}>
                            Are you sure you want to delete &#34;{game.title}&#34;? This action cannot be undone.
                        </p>
                        <div className={styles.deleteActions}>
                            <button
                                type="button"
                                onClick={handleDelete}
                                className={styles.confirmDelete}
                                data-voice-command="confirm-delete"
                            >
                                Confirm Delete
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowDeleteConfirm(false)}
                                className={styles.cancelDelete}
                                data-voice-command="cancel-delete"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <GameForm
                ref={formRef}
                onSubmit={handleSubmit}
                categories={categories}
                tags={tags}
                gameData={gameData}
            />
        </>
    )
}