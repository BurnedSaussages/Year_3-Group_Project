'use client'

import { useState, useEffect, JSX, useRef } from 'react'
import GameForm, { GameFormHandle } from '@/components/admin/GameForm'
import SuccessPopup from '@/components/admin/SuccessPopup'
import { useRouter } from 'next/navigation'
import { updateGame, deleteGame } from '@/app/lib/game-actions'
import { GameDetails } from '@/app/lib/definitions'
import styles from '../../styles/admin-game-form.module.css'
import { useVoiceCommands } from "@/components/admin/useVoiceCommands"

/**
 * Props for the EditGame component
 *
 * @property game - complete game details from database
 * @property categories - available categories from the database
 * @property tags - available tags from the database
 * @property selectedCategories - category IDs currently assigned to this game
 * @property selectedTags - tag IDs currently assigned to this game
 */
interface EditGameProps {
    game: GameDetails
    categories: Array<{category_id: number, name: string}>
    tags: Array<{tag_id: number, name: string}>
    selectedCategories: number[]
    selectedTags: number[]
}

/**
 * Edit Game Component
 *
 * Client component that handles the game editing and deletion workflow.
 * Displays a pre-populated game form, handles updates, shows success feedback,
 * and provides delete functionality with confirmation dialog.
 *
 * @param {EditGameProps} props - Component props
 * @param {GameDetails} props.game - Existing game data to edit
 * @param {Array} props.categories - List of available game categories
 * @param {Array} props.tags - List of available game tags
 * @param {number[]} props.selectedCategories - Pre-selected category IDs
 * @param {number[]} props.selectedTags - Pre-selected tag IDs
 * @returns {JSX.Element} The edit game form with delete button and success feedback
 */
export default function EditGame({ game, categories, tags, selectedCategories, selectedTags }: EditGameProps): JSX.Element {
    // Track whether to show success notification
    const [showSuccess, setShowSuccess] = useState(false)
    // Track whether to show delete confirmation dialog
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    // Reference to GameForm component
    const formRef = useRef<GameFormHandle>(null)
    // Router for navigation after update/delete
    const router = useRouter()

    // Enable voice commands for accessibility
    useVoiceCommands()

    /**
     * Auto-dismiss success notification and redirect after 2 seconds
     * Redirects to game details page
     */
    useEffect(() => {
        if (showSuccess) {
            const timer = setTimeout(() => {
                setShowSuccess(false)
                // Redirect to game details page after showing success message
                router.push(`/admin/games/${game.game_id}`)
            }, 2000)
            return () => clearTimeout(timer)
        }
    }, [showSuccess, router, game.game_id])

    /**
     * Handle form submission for game updates
     *
     * Processes the form data, appends game ID, calls the server action
     * to update the game, and shows success notification before redirect.
     *
     * @param {FormData} formData - Form data containing updated game information
     */
    async function handleSubmit(formData: FormData) {
        try {
            // Add game ID to form data for server action
            formData.append('game_id', game.game_id.toString())

            // Call server action to update game in database
            await updateGame(formData)

            // Show success notification (will redirect after 2 seconds)
            setShowSuccess(true)
        } catch (error) {
            console.error('Form submission error:', error)
        }
    }

    /**
     * Handle game deletion with cascading delete
     *
     * Deletes the game and ALL associated data.
     * Redirects to admin/games after successful deletion.
     */
    async function handleDelete() {
        try {
            // Call server action to delete game and all related data
            await deleteGame(game.game_id)

            // Redirect to admin games list after deletion
            router.push('/admin/games')
        } catch (error) {
            console.error('Delete error:', error)
            alert('Failed to delete game. Please try again.')
        }
    }

    /**
     * Prepare game data for form pre-population
     * Converts database format to form-compatible format
     */
    const gameData = {
        title: game.title,
        developer: game.developer,
        description: game.description,
        // Convert date to YYYY-MM-DD format for HTML date input
        date_released: new Date(game.date_released).toISOString().split('T')[0],
        // Convert null to empty string for form inputs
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
            {/* Success notification */}
            {showSuccess && <SuccessPopup message="Game successfully updated!" />}

            {/* Delete button with confirmation dialog */}
            <div className={styles.deleteButtonWrapper}>
                {!showDeleteConfirm ? (
                    // Initial delete button
                    <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(true)}
                        className={styles.deleteButton}
                        aria-label="Delete this game"
                    >
                        Delete Game
                    </button>
                ) : (
                    // Confirmation dialog with screen reader announcement
                    // aria-live="assertive" ensures screen readers announce it
                    <div className={styles.deleteConfirm} aria-live="assertive" role="alert">
                        <p className={styles.deleteWarning}>
                            Are you sure you want to delete &#34;{game.title}&#34;? This action cannot be undone.
                        </p>
                        <div className={styles.deleteActions}>
                            {/* Confirm delete button */}
                            <button
                                type="button"
                                onClick={handleDelete}
                                className={styles.confirmDelete}
                                data-voice-command="confirm-delete"
                            >
                                Confirm Delete
                            </button>
                            {/* Cancel delete button */}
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

            {/* Game form pre-populated with existing data */}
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