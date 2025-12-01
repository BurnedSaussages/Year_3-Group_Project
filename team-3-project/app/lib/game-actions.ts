'use server'

import { getConnection } from './data'
import { revalidatePath } from 'next/cache'

/**
 * Extracted game data structure from FormData
 */
interface ExtractedGameData {
    title: string
    developer: string
    description: string
    dateReleased: string
    appleLink: string
    googleLink: string
    thumbnail: string
    vision_accessible: boolean
    hearing_accessible: boolean
    speech_accessible: boolean
    motor_accessible: boolean
    cognitive_accessible: boolean
    selectedCategories: number[]
    selectedTags: number[]
}

/**
 * Helper: Extract Game Data from FormData
 *
 * Parses FormData and extracts all game-related fields into a structured object.
 * Used by both addGame and updateGame to avoid code duplication.
 *
 * @param {FormData} formData - Form data from game form submission
 * @returns {Object} Structured game data object
 */
function extractGameData(formData: FormData): ExtractedGameData {
    return {
        // Basic game info
        title: formData.get('title') as string,
        developer: formData.get('developer') as string,
        description: formData.get('description') as string,
        dateReleased: formData.get('date_released') as string,

        // Store links
        appleLink: formData.get('apple_link') as string,
        googleLink: formData.get('google_link') as string,

        // Thumbnail
        thumbnail: formData.get('thumbnail') as string,

        // Accessibility features
        vision_accessible: formData.get('has_vision_support') === 'on',
        hearing_accessible: formData.get('has_hearing_support') === 'on',
        speech_accessible: formData.get('has_speech_support') === 'on',
        motor_accessible: formData.get('has_motor_support') === 'on',
        cognitive_accessible: formData.get('has_cognitive_support') === 'on',

        // Categories
        selectedCategories: formData.getAll('categories').map(id => parseInt(id as string)),
        // Tags
        selectedTags: formData.getAll('tags').map(id => parseInt(id as string))
    }
}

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
export async function addGame(formData: FormData): Promise<{ success: boolean }> {
    // Extract all game data using helper function
    const gameData = extractGameData(formData)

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
                gameData.title,
                gameData.developer,
                gameData.description,
                gameData.dateReleased,
                gameData.appleLink || null,
                gameData.googleLink || null,
                gameData.thumbnail,
                gameData.cognitive_accessible,
                gameData.hearing_accessible,
                gameData.motor_accessible,
                gameData.speech_accessible,
                gameData.vision_accessible
            ]
        )

        // Get the newly inserted game's ID
        const gameId = result.insertId

        // Insert assigned categories into game_categories table
        if (gameData.selectedCategories.length > 0) {
            for (const categoryId of gameData.selectedCategories) {
                await conn.query(
                    `INSERT INTO game_categories (game_id, category_id) VALUES (?, ?)`,
                    [gameId, categoryId]
                )
            }
        }

        // Insert assigned tags into game_tags table
        if (gameData.selectedTags.length > 0) {
            for (const tagId of gameData.selectedTags) {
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

/**
 * Server Action: Update Game in Database
 *
 * Processes form data from the game edit form and updates game information
 * in the database. Handles all game details including accessibility features,
 * category associations, and tag associations.
 *
 * @param {FormData} formData - Form data containing all game information
 * @returns {Promise<{success: boolean}>} Success status object
 * @throws {Error} If database update fails
 */
export async function updateGame(formData: FormData): Promise<{ success: boolean }> {
    const gameId = parseInt(formData.get('game_id') as string)

    // Extract all game data using helper function
    const gameData = extractGameData(formData)

    let conn;
    try {
        conn = await getConnection()

        // Update game record
        await conn.query(
            `UPDATE games SET
                              title = ?, developer = ?, description = ?, date_released = ?,
                              apple_link = ?, google_link = ?, thumbnail = ?,
                              cognitive_accessible = ?, hearing_accessible = ?,
                              motor_accessible = ?, speech_accessible = ?, vision_accessible = ?
             WHERE game_id = ?`,
            [
                gameData.title,
                gameData.developer,
                gameData.description,
                gameData.dateReleased,
                gameData.appleLink || null,
                gameData.googleLink || null,
                gameData.thumbnail || null,
                gameData.cognitive_accessible,
                gameData.hearing_accessible,
                gameData.motor_accessible,
                gameData.speech_accessible,
                gameData.vision_accessible,
                gameId
            ]
        )

        // Delete old categories and tags
        await conn.query(`DELETE FROM game_categories WHERE game_id = ?`, [gameId])
        await conn.query(`DELETE FROM game_tags WHERE game_id = ?`, [gameId])

        // Insert new category associations
        if (gameData.selectedCategories.length > 0) {
            for (const categoryId of gameData.selectedCategories) {
                await conn.query(
                    `INSERT INTO game_categories (game_id, category_id) VALUES (?, ?)`,
                    [gameId, categoryId]
                )
            }
        }

        // Insert new tag associations
        if (gameData.selectedTags.length > 0) {
            for (const tagId of gameData.selectedTags) {
                await conn.query(
                    `INSERT INTO game_tags (game_id, tag_id) VALUES (?, ?)`,
                    [gameId, tagId]
                )
            }
        }

        // Revalidate pages to show updated game
        revalidatePath(`/admin/games/${gameId}`)
        revalidatePath('/admin/games')

    } catch (error) {
        console.error('Database error:', error)
        throw new Error('Failed to update game.')
    } finally {
        if (conn) conn.release()
    }

    return { success: true }
}

/**
 * Server Action: Delete Game from Database
 *
 * Deletes a game and its associated data:
 * - Categories and tags
 * - Reviews and their replies
 * - Favourites
 * - Reports (game reports, review reports, reply reports)
 *
 * @param {number} gameId - The ID of the game to delete
 * @throws {Error} If database deletion fails
 */
export async function deleteGame(gameId: number) {
    let conn;
    try {
        conn = await getConnection()

        // First, get all review IDs for this game (needed to delete replies and reports)
        const reviews = await conn.query<Array<{review_id: number}>>(
            `SELECT review_id FROM reviews WHERE game_id = ?`,
            [gameId]
        )
        const reviewIds = reviews.map(r => r.review_id)

        // If there are reviews, delete their associated data
        if (reviewIds.length > 0) {
            // Get all reply IDs for these reviews
            const replies = await conn.query<Array<{review_reply_id: number}>>(
                `SELECT review_reply_id FROM review_replies WHERE review_id IN (?)`,
                [reviewIds]
            )
            const replyIds = replies.map(r => r.review_reply_id)

            // Delete reported replies (if any)
            if (replyIds.length > 0) {
                await conn.query(
                    `DELETE FROM reported_reply WHERE reply_id IN (?)`,
                    [replyIds]
                )
            }

            // Delete review replies
            await conn.query(
                `DELETE FROM review_replies WHERE review_id IN (?)`,
                [reviewIds]
            )

            // Delete reported reviews
            await conn.query(
                `DELETE FROM reported_reviews WHERE review_id IN (?)`,
                [reviewIds]
            )
        }

        // Delete reviews for this game
        await conn.query(`DELETE FROM reviews WHERE game_id = ?`, [gameId])

        // Delete favourites for this game
        await conn.query(`DELETE FROM favourites WHERE game_id = ?`, [gameId])

        // Delete reported games
        await conn.query(`DELETE FROM reported_games WHERE game_id = ?`, [gameId])

        // Delete game categories associations
        await conn.query(`DELETE FROM game_categories WHERE game_id = ?`, [gameId])

        // Delete game tags associations
        await conn.query(`DELETE FROM game_tags WHERE game_id = ?`, [gameId])

        // Delete the game
        await conn.query(`DELETE FROM games WHERE game_id = ?`, [gameId])

        // Revalidate pages
        revalidatePath('/admin/games')
        revalidatePath('/games')

    } catch (error) {
        console.error('Database error:', error)
        throw new Error('Failed to delete game.')
    } finally {
        if (conn) conn.release()
    }
}