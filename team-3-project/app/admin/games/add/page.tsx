'use client'

import { addGame } from '@/app/lib/actions'
import { useFormStatus } from 'react-dom'
import React, { useState, useEffect } from 'react'
import styles from '../../../../styles/game-add.module.css'

function SubmitButton() {
    const { pending } = useFormStatus()

    return (
        <button
            type="submit"
            disabled={pending}
            className={styles.submitButton}
            aria-label={pending ? 'Adding game, please wait' : 'Add game to database'}
        >
            {pending ? 'Adding Game...' : 'Add Game'}
        </button>
    )
}

export default function Page() {
    const [showSuccess, setShowSuccess] = useState(false)
    const [uploadedFilename, setUploadedFilename] = useState('')
    const [uploadError, setUploadError] = useState('')
    const [fileSelected, setFileSelected] = useState(false)

    useEffect(() => {
        if (showSuccess) {
            const timer = setTimeout(() => {
                setShowSuccess(false)
            }, 3000)

            return () => clearTimeout(timer)
        }
    }, [showSuccess])

    async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0]
        if (!file) {
            setFileSelected(false)
            return
        }

        setFileSelected(true)
        setUploadError('')

        // Get the title from the form
        const form = event.target.form
        const titleInput = form?.querySelector('input[name="title"]') as HTMLInputElement
        const title = titleInput?.value

        if (!title) {
            setUploadError('Please enter a game title first')
            setFileSelected(false)
            // Reset the file input so user can try again
            event.target.value = ''
            return
        }

        const formData = new FormData()
        formData.append('file', file)
        formData.append('title', title)

        try {
            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            })

            const data = await response.json()

            if (response.ok) {
                setUploadedFilename(data.filename)
            } else {
                setUploadError(data.error || 'Upload failed')
                setFileSelected(false)
                // Reset the file input on error
                event.target.value = ''
            }
        } catch (error) {
            console.error('Upload error:', error)
            setUploadError('Failed to upload image')
            setFileSelected(false)
            // Reset the file input on error
            event.target.value = ''
        }
    }

    async function handleSubmit(formData: FormData) {
        try {
            // Add the uploaded filename to formData
            if (uploadedFilename) {
                formData.set('thumbnail', uploadedFilename)
            }

            await addGame(formData)
            setShowSuccess(true)
            setUploadedFilename('')
            setFileSelected(false)
        } catch (error) {
            console.error('Form submission error:', error)
        }
    }

    return (
        <main className={styles.container}>
            {showSuccess && (
                <div
                    className={styles.successPopup}
                    role="status"
                    aria-live="polite"
                    aria-atomic="true"
                >
                    <div className={styles.successContent}>
                        <span className={styles.successIcon} aria-hidden="true">✓</span>
                        <span className={styles.successText}>Game successfully added!</span>
                    </div>
                </div>
            )}

            <h1 className={styles.title}>Add New Game</h1>

            <form action={handleSubmit} className={styles.form} aria-label="Add new game form">
                {/* Title - Required */}
                <div className={styles.inputGroup}>
                    <label htmlFor="title" className={styles.label}>
                        Game Title <span className={styles.required} aria-label="required">*</span>
                    </label>
                    <input
                        type="text"
                        id="title"
                        name="title"
                        required
                        aria-required="true"
                        className={styles.input}
                        placeholder="Enter game title"
                    />
                </div>

                {/* Developer - Required */}
                <div className={styles.inputGroup}>
                    <label htmlFor="developer" className={styles.label}>
                        Developer <span className={styles.required} aria-label="required">*</span>
                    </label>
                    <input
                        type="text"
                        id="developer"
                        name="developer"
                        required
                        aria-required="true"
                        className={styles.input}
                        placeholder="Enter developer name"
                    />
                </div>

                {/* Description - Required */}
                <div className={styles.inputGroup}>
                    <label htmlFor="description" className={styles.label}>
                        Description <span className={styles.required} aria-label="required">*</span>
                    </label>
                    <textarea
                        id="description"
                        name="description"
                        required
                        aria-required="true"
                        rows={5}
                        className={styles.textarea}
                        placeholder="Enter game description"
                    />
                </div>

                {/* Date Released - Required */}
                <div className={styles.inputGroup}>
                    <label htmlFor="date_released" className={styles.label}>
                        Release Date <span className={styles.required} aria-label="required">*</span>
                    </label>
                    <input
                        type="date"
                        id="date_released"
                        name="date_released"
                        required
                        aria-required="true"
                        className={styles.input}
                    />
                </div>

                {/* Apple Link - Optional */}
                <div className={styles.inputGroup}>
                    <label htmlFor="apple_link" className={styles.label}>
                        Apple App Store Link
                    </label>
                    <input
                        type="url"
                        id="apple_link"
                        name="apple_link"
                        className={styles.input}
                        placeholder="https://apps.apple.com/..."
                        aria-describedby="apple-link-description"
                    />
                    <p id="apple-link-description" className={styles.helperText}>
                        Optional: Link to the game on Apple App Store
                    </p>
                </div>

                {/* Google Link - Optional */}
                <div className={styles.inputGroup}>
                    <label htmlFor="google_link" className={styles.label}>
                        Google Play Store Link
                    </label>
                    <input
                        type="url"
                        id="google_link"
                        name="google_link"
                        className={styles.input}
                        placeholder="https://play.google.com/store/apps/..."
                        aria-describedby="google-link-description"
                    />
                    <p id="google-link-description" className={styles.helperText}>
                        Optional: Link to the game on Google Play Store
                    </p>
                </div>

                {/* Thumbnail - FILE UPLOAD */}
                <div className={styles.inputGroup}>
                    <label htmlFor="thumbnail" className={styles.label}>
                        Game Thumbnail
                        <span className={styles.required} aria-label="required">*</span>
                    </label>

                    {/* Custom styled file upload */}
                    <div className={styles.fileUploadWrapper}>
                        <input
                            type="file"
                            id="thumbnail"
                            name="thumbnail_file"
                            accept="image/png,image/jpeg,image/jpg,image/webp"
                            required={!uploadedFilename}
                            onChange={handleFileUpload}
                            className={styles.fileInput}
                            aria-describedby="thumbnail-description"
                        />
                        <label htmlFor="thumbnail" className={styles.fileUploadButton} tabIndex={-1}>
                            {fileSelected ? 'Change File' : 'Choose File'}
                        </label>
                    </div>

                    <p id="thumbnail-description" className={styles.helperText}>
                        Upload an image for the game (PNG, JPG, or WebP)
                    </p>

                    {uploadedFilename && (
                        <p className={styles.successText} role="status">
                            ✓ Image uploaded successfully
                        </p>
                    )}
                    {uploadError && (
                        <p className={styles.errorText} role="alert">
                            ✗ {uploadError}
                        </p>
                    )}

                    {/* Hidden input to store the filename for form submission */}
                    <input type="hidden" name="thumbnail" value={uploadedFilename} />
                </div>

                {/* Accessibility Features - Checkboxes */}
                <fieldset className={styles.inputGroup}>
                    <legend className={styles.label}>
                        Accessibility Features
                    </legend>
                    <p className={styles.helperText} id="accessibility-description">
                        Select all accessibility features this game supports
                    </p>
                    <div className={styles.checkboxGroup} role="group" aria-describedby="accessibility-description">
                        <label className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                name="has_vision_support"
                                className={styles.checkbox}
                                aria-label="Game has vision support features"
                            />
                            <span>Vision Support</span>
                        </label>
                        <label className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                name="has_hearing_support"
                                className={styles.checkbox}
                                aria-label="Game has hearing support features"
                            />
                            <span>Hearing Support</span>
                        </label>
                        <label className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                name="has_speech_support"
                                className={styles.checkbox}
                                aria-label="Game has speech support features"
                            />
                            <span>Speech Support</span>
                        </label>
                        <label className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                name="has_motor_support"
                                className={styles.checkbox}
                                aria-label="Game has motor support features"
                            />
                            <span>Motor Support</span>
                        </label>
                        <label className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                name="has_cognitive_support"
                                className={styles.checkbox}
                                aria-label="Game has cognitive support features"
                            />
                            <span>Cognitive Support</span>
                        </label>
                    </div>
                </fieldset>

                <div className={styles.buttonWrapper}>
                    <SubmitButton />
                </div>
            </form>
        </main>
    )
}