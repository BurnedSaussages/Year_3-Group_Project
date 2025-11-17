'use client'

import { useFormStatus } from 'react-dom'
import React, {JSX, useState} from 'react'
import styles from '../../styles/game-add.module.css'

/**
 * Submit Button Component
 *
 * Displays form submission status and disables during submission.
 * Uses Next.js useFormStatus hook to track pending state.
 *
 * @returns {JSX.Element} Submit button with loading state
 */
function SubmitButton(): JSX.Element {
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

/**
 * Props for GameForm component
 */
interface GameFormProps {
    /** Callback function to handle form submission */
    onSubmit: (formData: FormData) => Promise<void>
}

/**
 * Game Form Component
 *
 * Form for adding a new game to the database.
 * Includes fields for game details, thumbnail upload, and accessibility features.
 * Handles file upload to server before form submission.
 *
 * @param {GameFormProps} props - Component props
 * @returns {JSX.Element} The complete game entry form
 */
export default function GameForm({ onSubmit }: GameFormProps): JSX.Element {
    // State for tracking uploaded thumbnail filename
    const [uploadedFilename, setUploadedFilename] = useState('')
    // State for displaying upload error messages
    const [uploadError, setUploadError] = useState('')
    // State to track if a file has been selected
    const [fileSelected, setFileSelected] = useState(false)

    /**
     * Handles file upload to server
     *
     * Validates that a game title exists before uploading.
     * Sends file to upload API endpoint and stores returned filename.
     * Resets file input on error to allow retry.
     *
     * @param {React.ChangeEvent<HTMLInputElement>} event - File input change event
     */
    async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0]

        // Exit if no file selected
        if (!file) {
            setFileSelected(false)
            return
        }

        setFileSelected(true)
        setUploadError('')

        // Get the game title from the form to use for filename
        const form = event.target.form
        const titleInput = form?.querySelector('input[name="title"]') as HTMLInputElement
        const title = titleInput?.value

        // Validate that title exists before uploading
        if (!title) {
            setUploadError('Please enter a game title first')
            setFileSelected(false)
            event.target.value = '' // Reset input to allow retry
            return
        }

        // Prepare file upload data
        const formData = new FormData()
        formData.append('file', file)
        formData.append('title', title)

        try {
            // Send file to upload API endpoint
            const response = await fetch('/api/games/upload', {
                method: 'POST',
                body: formData,
            })

            const data = await response.json()

            if (response.ok) {
                // Store filename for form submission
                setUploadedFilename(data.filename)
            } else {
                setUploadError(data.error || 'Upload failed')
                setFileSelected(false)
                event.target.value = '' // Reset on error
            }
        } catch (error) {
            console.error('Upload error:', error)
            setUploadError('Failed to upload image')
            setFileSelected(false)
            event.target.value = '' // Reset on error
        }
    }

    /**
     * Handles form submission
     *
     * Adds uploaded thumbnail filename to form data before submitting.
     *
     * @param {FormData} formData - The complete form data
     */
    async function handleSubmit(formData: FormData) {
        // Add uploaded filename to form data
        if (uploadedFilename) {
            formData.set('thumbnail', uploadedFilename)
        }
        await onSubmit(formData)
    }

    return (
        <form action={handleSubmit} className={styles.form} aria-label="Add new game form">

            {/* BASIC INFORMATION */}

            {/* Game Title Input - Required */}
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

            {/* Developer Input - Required */}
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

            {/* Game Description - Required */}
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

            {/* Release Date - Required */}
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

            {/* STORE LINKS - Optional */}

            {/* Apple App Store Link - Optional */}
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

            {/* Google Play Store Link - Optional */}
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


            {/*
            File Upload Component
            - Uploads image to /public directory via API
            - File is renamed based on game title
            - Shows success/error feedback to user
            */}

            {/* THUMBNAIL UPLOAD - Required */}
            <div className={styles.inputGroup}>
                <label htmlFor="thumbnail" className={styles.label}>
                    Game Thumbnail
                    <span className={styles.required} aria-label="required">*</span>
                </label>

                {/* Custom styled file input wrapper */}
                <div className={styles.fileUploadWrapper}>
                    {/* Hidden file input - styled via label */}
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
                    {/* Visual button label for file input */}
                    <label htmlFor="thumbnail" className={styles.fileUploadButton} tabIndex={-1}>
                        {fileSelected ? 'Change File' : 'Choose File'}
                    </label>
                </div>

                {/* Helper text for file requirements */}
                <p id="thumbnail-description" className={styles.helperText}>
                    Upload an image for the game (PNG, JPG, or WebP)
                </p>

                {/* Success feedback - shown after successful upload */}
                {uploadedFilename && (
                    <p className={styles.successText} role="status">
                        ✓ Image uploaded successfully
                    </p>
                )}

                {/* Error feedback - shown if upload fails */}
                {uploadError && (
                    <p className={styles.errorText} role="alert">
                        ✗ {uploadError}
                    </p>
                )}

                {/* Hidden input to store filename for form submission */}
                <input type="hidden" name="thumbnail" value={uploadedFilename} />
            </div>

            {/* ACCESSIBILITY FEATURES */}

            {/*
            Checkbox group for accessibility support
            - Each checkbox represents a different accessibility category
            - Multiple selections allowed
            - Submitted as individual form fields
            */}

            <fieldset className={styles.inputGroup}>
                <legend className={styles.label}>Accessibility Features</legend>
                <p className={styles.helperText} id="accessibility-description">
                    Select all accessibility features this game supports
                </p>
                <div className={styles.checkboxGroup} role="group" aria-describedby="accessibility-description">

                    {/* Vision Support Checkbox */}
                    <label className={styles.checkboxLabel}>
                        <input
                            type="checkbox"
                            name="has_vision_support"
                            className={styles.checkbox}
                            aria-label="Game has vision support features"
                        />
                        <span>Vision Support</span>
                    </label>

                    {/* Hearing Support Checkbox */}
                    <label className={styles.checkboxLabel}>
                        <input
                            type="checkbox"
                            name="has_hearing_support"
                            className={styles.checkbox}
                            aria-label="Game has hearing support features"
                        />
                        <span>Hearing Support</span>
                    </label>

                    {/* Speech Support Checkbox */}
                    <label className={styles.checkboxLabel}>
                        <input
                            type="checkbox"
                            name="has_speech_support"
                            className={styles.checkbox}
                            aria-label="Game has speech support features"
                        />
                        <span>Speech Support</span>
                    </label>

                    {/* Motor Support Checkbox */}
                    <label className={styles.checkboxLabel}>
                        <input
                            type="checkbox"
                            name="has_motor_support"
                            className={styles.checkbox}
                            aria-label="Game has motor support features"
                        />
                        <span>Motor Support</span>
                    </label>

                    {/* Cognitive Support Checkbox */}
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

            {/* FORM SUBMISSION */}

            {/* Submit button with loading state */}
            <div className={styles.buttonWrapper}>
                <SubmitButton />
            </div>
        </form>
    )
}