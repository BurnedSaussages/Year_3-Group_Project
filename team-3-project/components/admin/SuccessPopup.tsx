import styles from '../../styles/game-add.module.css'
import {JSX} from "react";

/**
 * Props for SuccessPopup component
 */
interface SuccessPopupProps {
    /** The success message to display */
    message: string
}

/**
 * Success Popup Component
 *
 * Displays a temporary success notification at the top of the screen.
 * Includes animation and auto-dismisses after timeout (controlled by parent).
 * Accessible via ARIA live region for screen readers.
 *
 * https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions
 *
 * @param {SuccessPopupProps} props - Component props
 * @returns {JSX.Element} Animated success notification popup
 *
 */
export default function SuccessPopup({ message }: SuccessPopupProps): JSX.Element {
    return (
        <div
            className={styles.successPopup}
            role="status"
            aria-live="polite"
            aria-atomic="true"
        >
            <div className={styles.successContent}>
                {/* Success checkmark icon */}
                <span className={styles.successIcon} aria-hidden="true">✓</span>
                {/* Success message text */}
                <span className={styles.successText}>{message}</span>
            </div>
        </div>
    )
}