import {useEffect, useRef} from 'react'
import SpeechRecognition, {useSpeechRecognition} from 'react-speech-recognition'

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
        // Adapted from Sam and Emma's code in development on Git

        // Delete game commands
        {
            command: ['delete game', 'delete this game', 'remove game'],
            callback: () => {
                const deleteButton = document.querySelector('.deleteButton, button[aria-label*="delete" i]') as HTMLButtonElement;
                if (deleteButton) {
                    deleteButton.click();
                }
            }
        },
        {
            command: ['confirm delete', 'yes delete', 'confirm deletion'],
            callback: () => {
                const confirmButton = document.querySelector('[data-voice-command="confirm-delete"]') as HTMLButtonElement;
                if (confirmButton) {
                    confirmButton.click();
                }
            }
        },
        {
            command: ['cancel delete', 'cancel deletion', 'cancel'],
            callback: () => {
                const cancelButton = document.querySelector('[data-voice-command="cancel-delete"]') as HTMLButtonElement;
                if (cancelButton) {
                    cancelButton.click();
                }
            }
        },

        {command: 'focus title', callback: () => focusField('title')},
        {command: 'focus developer', callback: () => focusField('developer')},
        {command: 'focus description', callback: () => focusField('description')},
        {command: 'focus release date', callback: () => focusField('date_released')},
        {command: 'focus apple link', callback: () => focusField('apple_link')},
        {command: 'focus google link', callback: () => focusField('google_link')},
        // Date input command
        {command: 'set date * * *', callback: (day: string, month: string, year: string) => setDate(day, month, year)},
        // Field navigation with clear commands
        {command: 'clear and focus title', callback: () => clearAndFocusField('title')},
        {command: 'clear and focus developer', callback: () => clearAndFocusField('developer')},
        {command: 'clear and focus description', callback: () => clearAndFocusField('description')},
        {command: 'clear and focus apple link', callback: () => clearAndFocusField('apple_link')},
        {command: 'clear and focus google link', callback: () => clearAndFocusField('google_link')},
        // Accessibility checkbox commands
        {command: ['check *', 'enable * support', 'enable * accessibility'], callback: (feature: string) => toggleAccessibility(feature, true)},
        {command: ['uncheck *', 'disable * support', 'disable * accessibility'], callback: (feature: string) => toggleAccessibility(feature, false)},

        // Category checkbox commands
        {command: ['check *', 'check the * category', 'select *', 'select the * category'], callback: (categoryName: string) => toggleCategory(categoryName, true)},
        {command: ['uncheck *', 'uncheck the * category', 'deselect *', 'deselect the * category'], callback: (categoryName: string) => toggleCategory(categoryName, false)},

        // Tags checkbox commands
        {command: ['check *', 'tag *', 'add tag *', 'add the tag *', 'select tag *'], callback: (tagName: string) => toggleTag(tagName, true)},
        {command: ['uncheck *', 'untag *', 'remove tag *', 'remove the tag *', 'deselect tag *'], callback: (tagName: string) => toggleTag(tagName, false)},

        // Form submission - multiple commands
        {command: 'add game', callback: () => clickSubmitButton()},
        {command: 'submit form', callback: () => clickSubmitButton()},
        {command: 'submit', callback: () => clickSubmitButton()},
        // Dictation control commands
        {command: 'start dictation', callback: () => startDictation(resetTranscriptRef.current)},
        {command: 'stop dictation', callback: () => stopDictation(resetTranscriptRef.current)},
        {command: 'clear field', callback: () => clearCurrentField()}
    ]

    // Initialize speech recognition with commands
    // https://kat-leight.medium.com/using-the-web-speech-api-in-react-1ca3f65b006d
    const { browserSupportsSpeechRecognition, listening, transcript, resetTranscript } = useSpeechRecognition({ commands })

    /**
     * Store resetTranscript in ref so commands can access it
     * Done in useEffect to avoid accessing refs during render
     */
    useEffect(() => {
        resetTranscriptRef.current = resetTranscript
    }, [resetTranscript])


    /**
     * Start speech recognition when component mounts
     * Stops when component unmounts to clean up resources
     * https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/continuous
     */
    useEffect(() => {
        if (browserSupportsSpeechRecognition) {
            console.log('Starting voice recognition')
            SpeechRecognition.startListening({ continuous: true })
        }

        // Cleanup: stop listening when component unmounts
        return () => {
            console.log('Stopping voice recognition')
            SpeechRecognition.stopListening()
        }
    }, [browserSupportsSpeechRecognition])

    // Log what's being heard
    useEffect(() => {
        if (transcript) {
            console.log('Voice Input:', transcript)
        }
    }, [transcript])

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
    // https://developer.mozilla.org/en-US/docs/Web/API/Document/activeElement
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
 * Stop dictation mode and remove command text from field
 *
 * @param {Function | null} resetTranscript - Function to clear the transcript
 */
function stopDictation(resetTranscript: (() => void) | null) {
    dictationActive = false

    // Get the currently focused field
    const activeElement = document.activeElement
    if (activeElement && (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement)) {
        // Remove "stop dictation" from the end of the field value
        const currentValue = activeElement.value
        activeElement.value = currentValue
            // Remove "stop dictation"
            .replace(/\s*stop\s+dictation\s*$/i, '')
            .trim()

        // Trigger input event so React recognizes the change
        // https://developer.mozilla.org/en-US/docs/Web/API/Event/bubbles
        const event = new Event('input', { bubbles: true })
        activeElement.dispatchEvent(event)
    }

    // Clear transcript to prevent further updates
    if (resetTranscript) {
        resetTranscript()
    }

    console.log('Dictation stopped')
}

/**
 * Update the currently focused field with speech transcript
 * Applies appropriate capitalization based on field type
 *
 * @param {string} transcript - The speech-to-text transcript
 */
function updateFocusedFieldWithTranscript(transcript: string) {
    const activeElement = document.activeElement
    if (activeElement && (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement)) {
        // Get field ID to determine capitalization style
        const fieldId = activeElement.id || activeElement.name

        // Set the capitalized value, apply capitalisation
        activeElement.value = capitalizeText(transcript, fieldId)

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
 * Capitalize text based on field type
 *
 * @param {string} text - The text to capitalize
 * @param {string} fieldId - The ID of the field to determine capitalization style
 * @returns {string} Capitalized text
 */
function capitalizeText(text: string, fieldId: string): string {
    if (!text) return text

    // Title case for title and developer fields (capitalize all words)
    if (fieldId === 'title' || fieldId === 'developer') {
        return text
            .split(' ')
            .map(word => {
                if (word.length === 0) return word
                return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            })
            .join(' ')
    }

    // Sentence case for description (capitalize first letter only)
    if (fieldId === 'description') {
        return text.charAt(0).toUpperCase() + text.slice(1)
    }

    // No capitalization for other fields
    return text
}


/**
 * Set the release date field to a specific date
 *
 * @param {string} day - Day of the month (1-31)
 * @param {string} month - Month name or number
 * @param {string} year - Year (YYYY or YY)
 *
 * @example
 * setDate("25", "December", "2024") → 2024-12-25
 * setDate("1", "January", "2025") → 2025-01-01
 */
function setDate(day: string, month: string, year: string) {
    console.log(`Set date called with: day="${day}", month="${month}", year="${year}"`)
    const dateField = document.getElementById('date_released') as HTMLInputElement
    if (!dateField) return

    // Parse day - convert word numbers to digits
    const dayMap: { [key: string]: string } = {
        'first': '1', '1st': '1',
        'second': '2', '2nd': '2',
        'third': '3', '3rd': '3',
        'fourth': '4', '4th': '4',
        'fifth': '5', '5th': '5',
        'sixth': '6', '6th': '6',
        'seventh': '7', '7th': '7',
        'eighth': '8', '8th': '8',
        'ninth': '9', '9th': '9',
        'tenth': '10', '10th': '10',
        'eleventh': '11', '11th': '11',
        'twelfth': '12', '12th': '12',
        'thirteenth': '13', '13th': '13',
        'fourteenth': '14', '14th': '14',
        'fifteenth': '15', '15th': '15',
        'sixteenth': '16', '16th': '16',
        'seventeenth': '17', '17th': '17',
        'eighteenth': '18', '18th': '18',
        'nineteenth': '19', '19th': '19',
        'twentieth': '20', '20th': '20',
        'twenty first': '21', '21st': '21',
        'twenty second': '22', '22nd': '22',
        'twenty third': '23', '23rd': '23',
        'twenty fourth': '24', '24th': '24',
        'twenty fifth': '25', '25th': '25',
        'twenty sixth': '26', '26th': '26',
        'twenty seventh': '27', '27th': '27',
        'twenty eighth': '28', '28th': '28',
        'twenty ninth': '29', '29th': '29',
        'thirtieth': '30', '30th': '30',
        'thirty first': '31', '31st': '31'
    }

    let dayNum = dayMap[day.toLowerCase()] || day

    // Ensure day is 2 digits
    if (dayNum.length === 1) {
        dayNum = '0' + dayNum
    }

    // Parse the month
    const monthMap: { [key: string]: string } = {
        'january': '01', 'jan': '01',
        'february': '02', 'feb': '02',
        'march': '03', 'mar': '03',
        'april': '04', 'apr': '04',
        'may': '05',
        'june': '06', 'jun': '06',
        'july': '07', 'jul': '07',
        'august': '08', 'aug': '08',
        'september': '09', 'sep': '09', 'sept': '09',
        'october': '10', 'oct': '10',
        'november': '11', 'nov': '11',
        'december': '12', 'dec': '12'
    }

    // Convert month name to number
    let monthNum = monthMap[month.toLowerCase()] || month

    // Ensure month is 2 digits
    if (monthNum.length === 1) {
        monthNum = '0' + monthNum
    }

    // Parse year - convert 2-digit to 4-digit if needed
    let yearNum = year
    if (yearNum.length === 2) {
        const currentYear = new Date().getFullYear()
        const currentCentury = Math.floor(currentYear / 100) * 100
        yearNum = String(currentCentury + parseInt(yearNum))
    }

    // Format as YYYY-MM-DD for HTML date input (REQUIRED FORMAT!)
    const formattedDate = `${yearNum}-${monthNum}-${dayNum}`

    dateField.value = formattedDate

    // Trigger input event so React recognizes the change
    const event = new Event('input', { bubbles: true })
    dateField.dispatchEvent(event)

    console.log(`Date set to: ${formattedDate}`)
}

/**
 * Toggle an accessibility checkbox by feature name
 * @param feature - The accessibility feature (e.g., "vision", "hearing")
 * @param checked - Whether to check or uncheck the box
 */
function toggleAccessibility(feature: string, checked: boolean) {
    const checkbox = document.querySelector(`input[name="has_${feature}_support"]`) as HTMLInputElement
    if (checkbox) checkbox.checked = checked
}

/**
 * Toggle a category checkbox by name
 * @param categoryName - The name of the category (e.g., "action", "puzzle")
 * @param checked - Whether to check or uncheck the box
 */
function toggleCategory(categoryName: string, checked: boolean) {
    // Normalize the category name (lowercase, trim whitespace)
    const normalizedName = categoryName.toLowerCase().trim()

    // Find all category checkboxes
    const checkboxes = document.querySelectorAll('input[name="categories"]')

    // Find the checkbox whose label matches the category name
    checkboxes.forEach((checkbox) => {
        const label = checkbox.parentElement?.textContent?.toLowerCase().trim()
        if (label === normalizedName) {
            (checkbox as HTMLInputElement).checked = checked
        }
    })
}

/**
 * Toggle a tag checkbox by name
 * @param tagName - The name of the tag (e.g., "multiplayer", "offline")
 * @param checked - Whether to check or uncheck the box
 */
function toggleTag(tagName: string, checked: boolean) {
    // Normalize the tag name (lowercase, trim whitespace)
    const normalizedName = tagName.toLowerCase().trim()

    // Find all tag checkboxes
    const checkboxes = document.querySelectorAll('input[name="tags"]')

    // Find the checkbox whose label matches the tag name
    checkboxes.forEach((checkbox) => {
        const label = checkbox.parentElement?.textContent?.toLowerCase().trim()
        if (label === normalizedName) {
            (checkbox as HTMLInputElement).checked = checked
        }
    })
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