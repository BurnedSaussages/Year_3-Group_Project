'use client'

import { addGame } from '@/app/lib/game-actions'
import { useState, useEffect, JSX, useRef } from 'react'
import GameForm, { GameFormHandle } from '@/components/admin/GameForm'
import SuccessPopup from '@/components/admin/SuccessPopup'
import {useVoiceCommands} from "@/components/admin/useVoiceCommands";

interface AddGameProps {
    categories: Array<{category_id: number, name: string}>
    tags: Array<{tag_id: number, name: string}>
}

export default function AddGame({ categories, tags }: AddGameProps): JSX.Element {
    const [showSuccess, setShowSuccess] = useState(false)
    const formRef = useRef<GameFormHandle>(null)

    useVoiceCommands()

    useEffect(() => {
        if (showSuccess) {
            const timer = setTimeout(() => setShowSuccess(false), 3000)
            return () => clearTimeout(timer)
        }
    }, [showSuccess])

    async function handleSubmit(formData: FormData) {
        try {
            await addGame(formData)
            setShowSuccess(true)
            // Reset form after successful submission
            formRef.current?.resetForm()
        } catch (error) {
            console.error('Form submission error:', error)
        }
    }

    return (
        <>
            {showSuccess && <SuccessPopup message="Game successfully added!" />}
            <GameForm
                ref={formRef}
                onSubmit={handleSubmit}
                categories={categories}
                tags={tags}
            />
        </>
    )
}