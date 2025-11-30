"use client";

import React, {useEffect, useState} from "react";
import FilterIcon from "@/components/icons/filterIcon";
import {GameListFiltersProps} from "@/components/games/gameListFilters";
import styles from "@/styles/games.module.css";
import { useRouter } from "next/navigation";
import CloseIcon from "@/components/icons/closeIcon";
import {createPortal} from "react-dom";
import GameListFilters from "@/components/games/gameListFilters";

/**
 * Props for the SearchHeading component
 */
interface SearchHeadingProps { totalResults: number; mobileFilterProps: GameListFiltersProps; isAdmin: string }

/**
 * Component to display the number of search results found (and the filter button on mobile)
 * @param totalResults - the number of games in the results list
 * @returns div containing the main heading and the mobile filter button (hidden by default)
 */
const SearchHeading: React.FC<SearchHeadingProps> = ({ totalResults, mobileFilterProps, isAdmin }) => {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className={styles["heading-container"]}>
            <h1 className={styles["search-heading"]}>{totalResults} results found {" "}
            {isAdmin === "/admin" && (
                <button
                    aria-label="Add new game"
                    className={styles.addButton}
                    onClick={() => router.push("/admin/games/add")}
                    >
                        +
                    </button>
                )}
            </h1>
            <button onClick={() => setIsOpen(true)} className={`${styles["primary-button"]} ${styles["show-filter-button"]}`}>
                <FilterIcon color="var(--text-primary)" className={styles["filter-icon"]}/>
                <p>Filter</p>
            </button>
            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
                <div>
                    <h2>Search Filters</h2>
                    <button aria-label="Close filters" onClick={() => setIsOpen(false)}>
                        <CloseIcon className={styles["close-filter-icon"]} color="var(--purple-main)"/>
                    </button>
                </div>
                <GameListFilters
                    disabilityFilter={mobileFilterProps.disabilityFilter}
                    genreFilter={mobileFilterProps.genreFilter}
                    addVoiceCommands={mobileFilterProps.addVoiceCommands}
                />
            </Modal>
        </div>
    );
}
export default SearchHeading;

// https://www.w3schools.com/react/react_portals.asp
interface ModalProps { isOpen: boolean; onClose: any; children: any;}
function Modal({ isOpen, onClose, children }: ModalProps) {
    if (!isOpen) return null;

    return createPortal(
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
        }}>
            <div style={{
                background: 'white',
                padding: '20px',
                borderRadius: '8px'
            }}>
                {children}
                {/*<button onClick={onClose}>Close</button>*/}
            </div>
        </div>,
        document.body
    );
}

// https://medium.com/@libran.ankur/create-a-modal-dialog-component-using-portal-in-next-js-3eb1bccf63e4
//
// interface ModalDialogProps {isOpen: boolean; onClose: any; children: any;}
// function ModalDialog({isOpen, onClose, children}: ModalDialogProps) {
//     const [render, setRender] = useState(false);
//     useEffect(() => {
//         setRender(true);
//     }, []);
//     useEffect(() => {
//         function handler(e: KeyboardEvent) {
//             if (e.key==="Escape") { onClose(); }
//         }
//         document.addEventListener("keydown", handler);
//         return () => document.removeEventListener("keydown", handler);
//     }, [onClose]);
//     return render ? createPortal(
//         <div className={`${styles["modal-overlay"]} ${isOpen && styles["show-modal"]}`}>
//             {children}
//         </div>
//         , document.body
//     ) : null;
// }