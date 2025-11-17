import { useEffect, useRef } from 'react'
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition'

/**
 * Custom hook for voice command recognition and dictation in forms
 * Provides hands-free navigation, interaction, and text input
 *
 * @returns {Object} Voice recognition state
 * @returns {boolean} browserSupportsSpeechRecognition - Whether browser supports voice
 * @returns {boolean} listening - Whether currently listening for commands
 */
export function useVoiceCommands(): object {
    const resetTranscriptRef = useRef<(() => void) | null>(null)

    /**
     * Voice commands for form interaction
     * Allows users to navigate and interact with forms hands-free
     */
    const commands = [
        // Field navigation commands
        {command: 'focus title', callback: () => focusField('title')},
        {command: 'focus developer', callback: () => focusField('developer')},
        {command: 'focus description', callback: () => focusField('description')},
        {command: 'focus release date', callback: () => focusField('date_released')},
        {command: 'focus apple link', callback: () => focusField('apple_link')},
        {command: 'focus google link', callback: () => focusField('google_link')},
        // Field navigation with clear commands
        {command: 'clear and focus title', callback: () => clearAndFocusField('title')},
        {command: 'clear and focus developer', callback: () => clearAndFocusField('developer')},
        {command: 'clear and focus description', callback: () => clearAndFocusField('description')},
        {command: 'clear and focus apple link', callback: () => clearAndFocusField('apple_link')},
        {command: 'clear and focus google link', callback: () => clearAndFocusField('google_link')},
        // Accessibility checkbox commands
        {command: 'check vision', callback: () => toggleCheckbox('has_vision_support', true)},
        {command: 'uncheck vision', callback: () => toggleCheckbox('has_vision_support', false)},
        {command: 'check hearing', callback: () => toggleCheckbox('has_hearing_support', true)},
        {command: 'uncheck hearing', callback: () => toggleCheckbox('has_hearing_support', false)},
        {command: 'check speech', callback: () => toggleCheckbox('has_speech_support', true)},
        {command: 'uncheck speech', callback: () => toggleCheckbox('has_speech_support', false)},
        {command: 'check motor', callback: () => toggleCheckbox('has_motor_support', true)},
        {command: 'uncheck motor', callback: () => toggleCheckbox('has_motor_support', false)},
        {command: 'check cognitive', callback: () => toggleCheckbox('has_cognitive_support', true)},
        {command: 'uncheck cognitive', callback: () => toggleCheckbox('has_cognitive_support', false)},
        // File and form submission commands
        {command: 'choose file', callback: () => clickFileButton()},
        {command: 'submit form', callback: () => clickSubmitButton()},
        // Dictation control commands
        {command: 'start dictation', callback: () => startDictation(resetTranscriptRef.current)},
        {command: 'stop dictation', callback: () => stopDictation()},
        {command: 'clear field', callback: () => clearCurrentField()}
    ]

    // Initialize speech recognition with commands
    const { browserSupportsSpeechRecognition, listening, transcript, resetTranscript } = useSpeechRecognition({ commands })

    /**
     * Store resetTranscript in ref so commands can access it
     * Done in useEffect to avoid accessing refs during render
     */
    useEffect(() => {
        resetTranscriptRef.current = resetTranscript
    }, [resetTranscript])

    /**
     * Start speech recognition when component mounts if browser supports it
     * Voice recognition runs silently in the background
     */
    useEffect(() => {
        if (browserSupportsSpeechRecognition && !listening) {
            SpeechRecognition.startListening({ continuous: true })
        }
    }, [browserSupportsSpeechRecognition, listening])

    /**
     * Update focused field with transcript when dictation is active
     */
    useEffect(() => {
        if (transcript && isDictating()) {
            updateFocusedFieldWithTranscript(transcript)
        }
    }, [transcript])

    return { browserSupportsSpeechRecognition, listening, transcript, resetTranscript }
}

// Track dictation state
let dictationActive = false

/**
 * Check if dictation mode is active
 */
function isDictating(): boolean {
    return dictationActive
}

/**
 * Start dictation mode
 * User's speech will be converted to text in the focused field
 *
 * @param {Function | null} resetTranscript - Function to clear the transcript
 */
function startDictation(resetTranscript: (() => void) | null) {
    const activeElement = document.activeElement
    if (activeElement && (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement)) {
        // Clear any previous transcript before starting dictation
        if (resetTranscript) {
            resetTranscript()
        }
        dictationActive = true
        console.log('Dictation started for field:', activeElement.id || activeElement.name)
    } else {
        console.log('Please focus on a text field before starting dictation')
    }
}

/**
 * Stop dictation mode
 */
function stopDictation() {
    dictationActive = false
    console.log('Dictation stopped')
}

/**
 * Update the currently focused field with speech transcript
 *
 * @param {string} transcript - The speech-to-text transcript
 */
function updateFocusedFieldWithTranscript(transcript: string) {
    const activeElement = document.activeElement
    if (activeElement && (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement)) {
        // For text inputs and textareas, set the value to the transcript
        activeElement.value = transcript

        // Trigger input event so React recognizes the change
        const event = new Event('input', { bubbles: true })
        activeElement.dispatchEvent(event)
    }
}

/**
 * Clear the currently focused field
 */
function clearCurrentField() {
    const activeElement = document.activeElement
    if (activeElement && (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement)) {
        activeElement.value = ''
        const event = new Event('input', { bubbles: true })
        activeElement.dispatchEvent(event)
        console.log('Field cleared')
    }
}

/**
 * Clear a field and then focus on it
 * Useful for starting fresh with a new field
 *
 * @param {string} fieldId - The ID of the field to clear and focus
 */
function clearAndFocusField(fieldId: string) {
    const field = document.getElementById(fieldId)
    if (field && (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) {
        // Clear the field
        field.value = ''
        const event = new Event('input', { bubbles: true })
        field.dispatchEvent(event)

        // Focus on it
        field.focus()

        console.log(`Cleared and focused: ${fieldId}`)
    }
}

/**
 * Focus on a specific form field by ID
 *
 * @param {string} fieldId - The ID of the field to focus
 */
function focusField(fieldId: string) {
    const field = document.getElementById(fieldId)
    if (field) {
        field.focus()
    }
}

/**
 * Toggle a checkbox by name
 *
 * @param {string} checkboxName - The name attribute of the checkbox
 * @param {boolean} checked - Whether to check or uncheck the box
 */
function toggleCheckbox(checkboxName: string, checked: boolean) {
    const checkbox = document.querySelector(`input[name="${checkboxName}"]`) as HTMLInputElement
    if (checkbox) {
        checkbox.checked = checked
    }
}

/**
 * Click the file upload button via voice command
 * Opens file picker by clicking the label
 */
function clickFileButton() {
    const fileButton = document.querySelector('label[for="thumbnail"]')
    if (fileButton) {
        (fileButton as HTMLLabelElement).click()
    }
}

/**
 * Submit the form via voice command
 * Triggers form submission
 */
function clickSubmitButton() {
    const form = document.querySelector('form')
    if (form) {
        form.requestSubmit()
    }
}