// https://nextjs.org/docs/app/getting-started/updating-data

'use server'

import { getConnection } from './data'
import { revalidatePath } from 'next/cache'

export async function addGame(formData: FormData) {
    const title = formData.get('title') as string
    const developer = formData.get('developer') as string
    const description = formData.get('description') as string
    const dateReleased = formData.get('date_released') as string
    const appleLink = formData.get('apple_link') as string
    const googleLink = formData.get('google_link') as string
    const thumbnail = formData.get('thumbnail') as string
    // Get checkbox values (will be 'on' if checked, null if unchecked)
    const vision_accessible = formData.get('has_vision_support') === 'on'
    const hearing_accessible = formData.get('has_hearing_support') === 'on'
    const speech_accessible = formData.get('has_speech_support') === 'on'
    const motor_accessible = formData.get('has_motor_support') === 'on'
    const cognitive_accessible = formData.get('has_cognitive_support') === 'on'

    let conn;
    try {
        conn = await getConnection()

        await conn.query(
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
                thumbnail || null,
                vision_accessible,
                hearing_accessible,
                speech_accessible,
                motor_accessible,
                cognitive_accessible
            ]
        )

        // Revalidate the games list page
        revalidatePath('/admin/games')

    } catch (error) {
        console.error('Database error:', error)
        throw new Error('Failed to add game. Please try again.')
    } finally {
        if (conn) conn.release()
    }

    // Return success instead of redirecting
    return { success: true }
}
