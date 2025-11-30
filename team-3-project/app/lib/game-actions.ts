'use server'

import { getConnection } from './data'
import { revalidatePath } from 'next/cache'

/**
 * Server Action: Add Game to Database
 *
 * Processes form data from the game upload form and inserts new game information
 * into the database. Handles all game details including accessibility features
 * and category associations.
 *
 * // https://nextjs.org/docs/app/getting-started/updating-data
 *
 * @param {FormData} formData - Form data containing all game information
 * @returns {Promise<{success: boolean}>} Success status object
 * @throws {Error} If database insertion fails
 *
 */
export async function addGame(formData: FormData) {
    // Extract required game details from form data
    const title = formData.get('title') as string
    const developer = formData.get('developer') as string
    const description = formData.get('description') as string
    const dateReleased = formData.get('date_released') as string

    // Extract optional store links from form data
    const appleLink = formData.get('apple_link') as string
    const googleLink = formData.get('google_link') as string

    // Extract uploaded thumbnail filename
    const thumbnail = formData.get('thumbnail') as string

    // Extract accessibility feature checkboxes
    // Checkboxes return 'on' when checked, null when unchecked
    const vision_accessible = formData.get('has_vision_support') === 'on'
    const hearing_accessible = formData.get('has_hearing_support') === 'on'
    const speech_accessible = formData.get('has_speech_support') === 'on'
    const motor_accessible = formData.get('has_motor_support') === 'on'
    const cognitive_accessible = formData.get('has_cognitive_support') === 'on'

    // Extract selected categories and tags
    const selectedCategories = formData.getAll('categories').map(id => parseInt(id as string))
    const selectedTags = formData.getAll('tags').map(id => parseInt(id as string))

    // Database connection variable
    let conn;

    try {
        // Get database connection from pool
        conn = await getConnection()

        // Insert new game record into database
        const result = await conn.query<{insertId: number}>(
            `INSERT INTO games
             (title, developer, description, date_released, apple_link, google_link, thumbnail,
              cognitive_accessible, hearing_accessible, motor_accessible, speech_accessible, vision_accessible)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                title,
                developer,
                description,
                dateReleased,
                appleLink || null,
                googleLink || null,
                thumbnail,
                cognitive_accessible,
                hearing_accessible,
                motor_accessible,
                speech_accessible,
                vision_accessible
            ]
        )

        // Get the newly inserted game's ID
        const gameId = result.insertId

        // Insert assigned categories into game_categories table
        if (selectedCategories.length > 0) {
            for (const categoryId of selectedCategories) {
                await conn.query(
                    `INSERT INTO game_categories (game_id, category_id) VALUES (?, ?)`,
                    [gameId, categoryId]
                )
            }
        }

        // Insert assigned tags into game_tags table
        if (selectedTags.length > 0) {
            for (const tagId of selectedTags) {
                await conn.query(
                    `INSERT INTO game_tags (game_id, tag_id) VALUES (?, ?)`,
                    [gameId, tagId]
                )
            }
        }

        // Revalidate the admin games list page to show newly added game
        // This clears Next.js cache for the path
        // https://nextjs.org/docs/app/api-reference/functions/revalidatePath
        revalidatePath('/admin/games')

    } catch (error) {
        // Log error details for debugging
        console.error('Database error:', error)

        // Throw user-friendly error message
        throw new Error('Failed to add game. Please try again.')

    } finally {
        // Always release database connection back to pool
        // Prevents connection leaks
        if (conn) conn.release()
    }

    // Return success status to client
    return { success: true }
}