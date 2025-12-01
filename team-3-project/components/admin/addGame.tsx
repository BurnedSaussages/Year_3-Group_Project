'use client'

import { useState, useEffect, JSX, useRef } from 'react'
import GameForm, { GameFormHandle } from '@/components/admin/GameForm'
import SuccessPopup from '@/components/admin/SuccessPopup'
import { addGame } from '@/app/lib/game-actions'
import { useVoiceCommands } from "@/components/admin/useVoiceCommands"

/**
 * Props for the AddGame component
 *
 *  @property categories - available categories from the database
 *  @property tags - available tags from the database
 */
interface AddGameProps {
    categories: Array<{category_id: number, name: string}>
    tags: Array<{tag_id: number, name: string}>
}

/**
 * Add Game Component
 *
 * Client component that handles adding a new game.
 * Displays the game form, handles submission, shows success feedback,
 * and automatically resets the form after submit.
 *
 * @param {AddGameProps} props - Components props
 * @param {Array} props.categories - List of available game categories
 * @param {Array} props.tags - List of available game tags
 * @returns {JSX.Element} The Add Game form with success feedback
 */
export default function AddGame({ categories, tags }: AddGameProps): JSX.Element {
    const [showSuccess, setShowSuccess] = useState(false)
    const formRef = useRef<GameFormHandle>(null)

    // Enable voice commands for accessibility
    useVoiceCommands()

    /**
     * Auto-dismiss success notification after 3 seconds
     * Cleanup timer on unmount to prevent memory leaks
     */
    useEffect(() => {
        if (showSuccess) {
            const timer = setTimeout(() => setShowSuccess(false), 3000)
            // https://developer.mozilla.org/en-US/docs/Web/API/Window/clearTimeout
            return () => clearTimeout(timer)
        }
    }, [showSuccess])

    /**
     * Handle form submission
     *
     * Processes the form data, calls the server action to add the game,
     * shows success notification, and resets the form
     *
     * @param {FormData} formData - Form data containing all game information
     */
    async function handleSubmit(formData: FormData) {
        try {
            // Call server action to insert game into database
            await addGame(formData)
            // Show success notification
            setShowSuccess(true)
            // Reset form after successful submission
            formRef.current?.resetForm()
        } catch (error) {
            console.error('Form submission error:', error)
        }
    }

    return (
        <>
            {/* Success notification - dismisses automatically after 3 seconds */}
            {showSuccess && <SuccessPopup message="Game successfully added!" />}

            {/* Game form */}
            <GameForm
                ref={formRef}
                onSubmit={handleSubmit}
                categories={categories}
                tags={tags}
            />
        </>
    )
}