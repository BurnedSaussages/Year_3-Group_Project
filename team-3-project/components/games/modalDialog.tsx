import {RefObject} from "react";
import {createPortal} from "react-dom";
import styles from "@/styles/games.module.css";

// modal dialog code copied directly from: (but updated the styles -> classnames myself)
// https://www.w3schools.com/react/react_portals.asp

/**
 * Props for the ModalDialog component
 */
interface ModalDialogProps { isOpen: boolean; onClose: any; ref: RefObject<any>; children: any;}

/**
 * Function to create a modal dialog box
 * @param isOpen
 * @param onClose
 * @param ref
 * @param children
 * @returns
 */
export default function ModalDialog({ isOpen, onClose, ref, children }: ModalDialogProps) {
    if (!isOpen) return null;

    return createPortal(
        <div className={styles["dialog-background"]}>
            <div className={styles["mobile-filters-container"]} ref={ref}>
                {children}
            </div>
        </div>,
        document.body
    );
}