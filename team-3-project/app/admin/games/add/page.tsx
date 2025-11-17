'use client'

import { addGame } from '@/app/lib/game-actions'
import {useState, useEffect, JSX} from 'react'
import GameForm from '@/components/admin/GameForm'
import SuccessPopup from '@/components/admin/SuccessPopup'
import styles from '../../../../styles/game-add.module.css'

/**
 * Add Game Page
 *
 * Admin page for adding new games to the database.
 * Handles form submission and displays success notification.
 *
 * https://legacy.reactjs.org/docs/introducing-jsx.html
 *
 * @returns {JSX.Element} The add game page with form and success popup
 */
export default function Page(): JSX.Element {
    // State to control success popup visibility
    const [showSuccess, setShowSuccess] = useState(false)

    /**
     * Auto-hide success popup after 3 seconds
     */
    useEffect(() => {
        if (showSuccess) {
            const timer = setTimeout(() => setShowSuccess(false), 3000)
            return () => clearTimeout(timer)
        }
    }, [showSuccess])

    /**
     * Handles form submission by calling the server action
     * and displaying success notification
     *
     * @param {FormData} formData - The form data containing game details
     */
    async function handleSubmit(formData: FormData) {
        try {
            await addGame(formData)
            setShowSuccess(true)
        } catch (error) {
            console.error('Form submission error:', error)
        }
    }

    return (
        <main className={styles.container}>
            {/* Success notification popup */}
            {showSuccess && <SuccessPopup message="Game successfully added!" />}

            <h1 className={styles.title}>Add New Game</h1>

            {/* Main game input form */}
            <GameForm onSubmit={handleSubmit} />
        </main>
    )
}