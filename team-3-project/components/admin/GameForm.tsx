'use client'

import { useFormStatus } from 'react-dom'
import React, {forwardRef, JSX, useImperativeHandle, useRef, useState} from 'react'
import { useVoiceCommands } from './useVoiceCommands'
import styles from '../../styles/admin-game-form.module.css'
import Image from 'next/image'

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
            aria-label={pending ? 'Saving game, please wait' : 'Submit'}
        >
            {pending ? 'Saving...' : 'Submit'}
        </button>
    )
}

/**
 * Props for GameForm component
 */
interface GameFormProps {
    /** Callback function to handle form submission */
    onSubmit: (formData: FormData) => Promise<void>
    /** Available categories from the database */
    categories: Array<{ category_id: number, name: string }>
    /** Available tags from the database */
    tags: Array<{ tag_id: number, name: string }>
    /** Existing game data for edit mode */
    gameData?: {
        title: string
        developer: string
        description: string
        date_released: string
        apple_link: string
        google_link: string
        thumbnail: string
        selectedCategories: number[]
        selectedTags: number[]
        has_vision_support: boolean
        has_hearing_support: boolean
        has_speech_support: boolean
        has_motor_support: boolean
        has_cognitive_support: boolean
    }
}

/**
 * Handle interface for GameForm ref
 */
export interface GameFormHandle {
    resetForm: () => void
}

/**
 * Game Form Component
 *
 * Form for adding a new game to the database with voice command support.
 * Includes fields for game details, thumbnail upload, and accessibility features.
 * Handles file upload to server before form submission.
 *
 * @param {GameFormProps} props - Component props
 * @returns {JSX.Element} The complete game entry form with voice control
 */
const GameForm = forwardRef<GameFormHandle, GameFormProps>(function GameForm(
    { onSubmit, categories, tags, gameData },
    ref
) {
    // State for tracking uploaded thumbnail filename
    const [uploadedFilename, setUploadedFilename] = useState(gameData?.thumbnail || '')
    // State for displaying upload error messages
    const [uploadError, setUploadError] = useState('')
    // State to track if a file has been selected
    const [fileSelected, setFileSelected] = useState(false)

    const formRef = useRef<HTMLFormElement>(null)

    // Expose reset function to parent
    // https://react.dev/reference/react/useImperativeHandle
    useImperativeHandle(ref, () => ({
        resetForm: () => {
            if (formRef.current) {
                formRef.current.reset()
                setUploadedFilename('')
                setFileSelected(false)
                setUploadError('')
            }
        }
    }))

    // Initialize voice commands (runs silently in background)
    useVoiceCommands()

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

        // Prepare file upload data
        const formData = new FormData()
        formData.append('file', file)

        try {
            // Send file to upload API endpoint
            const response = await fetch('/api/admin/games/add', {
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
     * Custom submit handler with category validation, live error clearing, thumbnail injection, and server-action call
     *
     * https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/forms_and_events/
     * https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement
     *
     * @param {React.FormEvent<HTMLFormElement>} event - Form submission event
     */
    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        // Prevent default form submission
        // https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault
        event.preventDefault()

        const formData = new FormData(event.currentTarget)

        // Validate at least one category is selected
        const selectedCategories = formData.getAll('categories')
        if (selectedCategories.length === 0) {
            // Find the first checkbox and set custom validity
            const firstCheckbox = document.querySelector('input[name="categories"]') as HTMLInputElement
            if (firstCheckbox) {
                firstCheckbox.setCustomValidity('Please select at least one category')
                firstCheckbox.reportValidity()

                // Clear the custom validity on the FIRST checkbox when ANY checkbox changes
                const allCheckboxes = document.querySelectorAll('input[name="categories"]')
                allCheckboxes.forEach(checkbox => {
                    checkbox.addEventListener('change', () => {
                        // Always clear the error from the first checkbox
                        firstCheckbox.setCustomValidity('')
                    }, {once: true})
                })
            }
            return
        }

        // Add uploaded filename to form data
        if (uploadedFilename) {
            formData.set('thumbnail', uploadedFilename)
        }
        await onSubmit(formData)
    }

    return (
        <form ref={formRef} onSubmit={handleSubmit} className={styles.form} aria-label="Add new game form">

            {/* Game Title - Required */}
            {/* Pre-filled in edit mode */}
            <div className={styles.inputGroup}>
                <label htmlFor="title" className={styles.label}>
                    Title <span className={styles.required} aria-label="required">*</span>
                </label>
                <input
                    type="text"
                    id="title"
                    name="title"
                    required
                    aria-required="true"
                    className={styles.input}
                    placeholder="Enter game title"
                    // https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/defaultValue
                    defaultValue={gameData?.title}
                />
            </div>

            {/* Developer - Required */}
            {/* Pre-filled in edit mode */}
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
                    defaultValue={gameData?.developer}
                />
            </div>

            {/* Game Description - Required */}
            {/* Pre-filled in edit mode */}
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
                    defaultValue={gameData?.description}
                />
            </div>

            {/* Release Date - Required */}
            {/* Pre-filled in edit mode */}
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
                    defaultValue={gameData?.date_released}
                />
            </div>

            {/* Apple App Store Link - Optional */}
            {/* Pre-filled in edit mode */}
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
                    defaultValue={gameData?.apple_link || ''}
                />
                <p id="apple-link-description" className={styles.helperText}>
                    Optional: Link to the game on Apple App Store
                </p>
            </div>

            {/* Google Play Store Link - Optional */}
            {/* Pre-filled in edit mode */}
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
                    defaultValue={gameData?.google_link || ''}
                />
                <p id="google-link-description" className={styles.helperText}>
                    Optional: Link to the game on Google Play Store
                </p>
            </div>

            {/* THUMBNAIL UPLOAD */}
            <div className={styles.inputGroup}>
                <label htmlFor="thumbnail" className={styles.label}>
                    Thumbnail <span className={styles.required} aria-label="required">*</span>
                </label>

                {/* Show current or newly uploaded thumbnail */}
                {(gameData?.thumbnail || uploadedFilename) && (
                    <div className={styles.currentThumbnail}>
                        <p className={styles.helperText}>
                            {gameData?.thumbnail && !uploadedFilename ? 'Current thumbnail:' : 'Uploaded thumbnail:'}
                        </p>
                        <Image
                            src={`/${uploadedFilename || gameData?.thumbnail}`}
                            alt="Game thumbnail preview"
                            width={200}
                            height={200}
                            className={styles.thumbnailPreview}
                        />
                    </div>
                )}

                {/* Thumbnail wrapper */}
                <div className={styles.fileUploadWrapper}>
                    {/* Hidden file input - styled via label */}
                    <input
                        type="file"
                        id="thumbnail"
                        name="thumbnail_file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        required={!uploadedFilename && !gameData?.thumbnail}
                        onChange={handleFileUpload}
                        className={styles.fileInput}
                        aria-describedby="thumbnail-description"
                    />
                    {/* Visual button label for file input */}
                    <label htmlFor="thumbnail" className={styles.fileUploadButton} tabIndex={-1}>
                        {gameData?.thumbnail ? 'Change Thumbnail' : (fileSelected ? 'Change File' : 'Choose File')}
                    </label>
                </div>

                {/* Helper text for file requirements */}
                <p id="thumbnail-description" className={styles.helperText}>
                    {gameData?.thumbnail
                        ? 'Upload a new image to replace the current thumbnail (PNG, JPG, or WebP)'
                        : 'Upload an image for the game (PNG, JPG, or WebP)'}
                </p>

                {/* Success feedback - shown after successful upload */}
                {uploadedFilename && fileSelected && (
                    <p className={styles.successText} role="status">
                        ✓ {gameData?.thumbnail ? 'New image uploaded successfully' : 'Image uploaded successfully'}
                    </p>
                )}

                {/* Error feedback - shown if upload fails */}
                {uploadError && (
                    <p className={styles.errorText} role="alert">
                        ✗ {uploadError}
                    </p>
                )}

                {/* Hidden input to store filename for form submission */}
                <input
                    type="hidden"
                    name="thumbnail"
                    value={uploadedFilename || gameData?.thumbnail || ''}
                />
            </div>

            {/* Accessibility */}
            {/* Pre-checked in edit mode */}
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
                            aria-label="Vision"
                            defaultChecked={gameData?.has_vision_support || false}
                        />
                        <span>Vision</span>
                    </label>

                    {/* Hearing Support Checkbox */}
                    <label className={styles.checkboxLabel}>
                        <input
                            type="checkbox"
                            name="has_hearing_support"
                            className={styles.checkbox}
                            aria-label="Hearing"
                            defaultChecked={gameData?.has_hearing_support || false}
                        />
                        <span>Hearing</span>
                    </label>

                    {/* Speech Support Checkbox */}
                    <label className={styles.checkboxLabel}>
                        <input
                            type="checkbox"
                            name="has_speech_support"
                            className={styles.checkbox}
                            aria-label="Speech"
                            defaultChecked={gameData?.has_speech_support || false}
                        />
                        <span>Speech</span>
                    </label>

                    {/* Motor Support Checkbox */}
                    <label className={styles.checkboxLabel}>
                        <input
                            type="checkbox"
                            name="has_motor_support"
                            className={styles.checkbox}
                            aria-label="Motor"
                            defaultChecked={gameData?.has_motor_support || false}
                        />
                        <span>Motor</span>
                    </label>

                    {/* Cognitive Support Checkbox */}
                    <label className={styles.checkboxLabel}>
                        <input
                            type="checkbox"
                            name="has_cognitive_support"
                            className={styles.checkbox}
                            aria-label="Cognitive"
                            defaultChecked={gameData?.has_cognitive_support || false}
                        />
                        <span>Cognitive</span>
                    </label>
                </div>
            </fieldset>

            {/* Categories - Required (minimum 1) */}
            {/* Pre-checked in edit mode */}
            <fieldset className={styles.inputGroup}>
                <legend className={styles.label}>
                    Categories <span className={styles.required} aria-label="required">*</span>
                </legend>
                <p className={styles.helperText} id="categories-description">
                    Select all categories that apply to this game
                </p>
                <div className={styles.checkboxGroup} role="group" aria-describedby="categories-description">
                    {categories.map((category) => (
                        <label key={category.category_id} className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                name="categories"
                                value={category.category_id}
                                className={styles.checkbox}
                                aria-label={`${category.name}`}
                                defaultChecked={gameData?.selectedCategories.includes(category.category_id)}
                            />
                            <span>{category.name}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            {/* Tags */}
            {/* Pre-checked in edit mode */}
            <fieldset className={styles.inputGroup}>
                <legend className={styles.label}>Tags</legend>
                <p className={styles.helperText} id="tags-description">
                    Select all tags that apply to this game (optional)
                </p>
                <div className={styles.checkboxGroup} role="group" aria-describedby="tags-description">
                    {tags.map((tag) => (
                        <label key={tag.tag_id} className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                name="tags"
                                value={tag.tag_id}
                                className={styles.checkbox}
                                aria-label={`${tag.name}`}
                                defaultChecked={gameData?.selectedTags.includes(tag.tag_id)}
                            />
                            <span>{tag.name}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            {/* Submit button with loading state */}
            <div className={styles.buttonWrapper}>
                <SubmitButton/>
            </div>
        </form>
    )
})

export default GameForm