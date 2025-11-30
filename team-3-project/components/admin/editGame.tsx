'use client'

import {updateGame} from '@/app/lib/game-actions'
import { useState, useEffect, JSX, useRef } from 'react'
import GameForm, { GameFormHandle } from '@/components/admin/GameForm'
import SuccessPopup from '@/components/admin/SuccessPopup'
import {GameDetails} from "@/app/lib/definitions";

interface EditGameProps {
    game: GameDetails
    categories: Array<{category_id: number, name: string}>
    tags: Array<{tag_id: number, name: string}>
    selectedCategories: number[]
    selectedTags: number[]
}

export default function EditGame({ game, categories, tags, selectedCategories, selectedTags }: EditGameProps): JSX.Element {
    const [showSuccess, setShowSuccess] = useState(false)
    const formRef = useRef<GameFormHandle>(null)

    useEffect(() => {
        if (showSuccess) {
            const timer = setTimeout(() => setShowSuccess(false), 3000)
            return () => clearTimeout(timer)
        }
    }, [showSuccess])

    async function handleSubmit(formData: FormData) {
        try {
            // Add game_id to formData
            formData.append('game_id', game.game_id.toString())
            await updateGame(formData)
            setShowSuccess(true)
        } catch (error) {
            console.error('Form submission error:', error)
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