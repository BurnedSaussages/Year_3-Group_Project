import { getCategories, getTags, getGameDetails, getGameCategories, getGameTags } from '@/app/lib/data'
import EditGame from '@/components/admin/editGame'
import styles from '../../../../../styles/admin-game-form.module.css'
import { notFound } from "next/navigation"
import {JSX} from "react";
import {Metadata} from "next";

export const metadata: Metadata = {
    title: "Edit Game form",
};

/**
 * Props for the Edit Game Page
 */
interface PageProps {
    /** Dynamic route parameters */
    params: Promise<{ game_id: string }>
}

/**
 * Edit Game Page
 *
 * Server component that fetches game details, categories, tags, and selections,
 * then renders the edit form. Displays 404 if the game is not found.
 *
 * @param {PageProps} props - Page props containing route parameters
 * @returns {Promise<JSX.Element>} The edit game page with pre-filled form
 */
export default async function Page({ params }: PageProps): Promise<JSX.Element> {
    const { game_id } = await params
    const gameId = parseInt(game_id)

    // Fetch all required data in parallel for optimal performance
    const [game, categories, tags, selectedCategories, selectedTags] = await Promise.all([
        getGameDetails(gameId),
        getCategories(),
        getTags(),
        getGameCategories(gameId),
        getGameTags(gameId)
    ])

    // If game not found, show 404
    if (!game) {
        notFound()
    }

    return (
        <main className={styles.container}>
            <h1 className={styles.title}>Edit Game</h1>
            <EditGame
                game={game}
                categories={categories}
                tags={tags}
                selectedCategories={selectedCategories}
                selectedTags={selectedTags}
            />
        </main>
    )
}