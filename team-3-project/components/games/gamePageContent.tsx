"use client";

import React, {RefObject, useEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import SpeechRecognition, {useSpeechRecognition} from "react-speech-recognition";
import FocusTrap from "focus-trap-react";
import {useRouter} from "next/navigation";
import GameListFilters from "@/components/games/gameListFilters";
import ResultsList from "@/components/games/resultsList";
import FilterIcon from "@/components/icons/filterIcon";
import CloseIcon from "@/components/icons/closeIcon";
import {GameOverview} from "@/app/lib/definitions";
import styles from "@/styles/games.module.css";

/**
 * Props for the GamePageContent component
 */
interface GamePageContentProps { results: GameOverview[], searchFilter: string, disabilityFilter: string, genreFilter: string, platformFilter: string, isAdmin: string }

/**
 * Container component to hold all the client-side logic in one place, including the voice commands. Returns the
 * following components: FilterBox, SearchHeading, and ResultsList.
 * @param {GameOverview[]} results - list of games from the database to pass to ResultsList
 * @param {string} disabilityFilter - which (if any) disabilities are filtered, to pass to FilterBox
 * @param {string} genreFilter - which (if any) genre is selected, to pass to GameListFilters
 */
const GamePageContent: React.FC<GamePageContentProps> = ({results, searchFilter, disabilityFilter, genreFilter, platformFilter, isAdmin}) => {
    const router = useRouter();
    const [isMobile, setIsMobile] = useState(false);
    const modalRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);
    /** setting the voice commands to navigate to the game details page and apply various filters */
    let commands = [
        { command: ["Open filters", "Show filters"], callback: () => { if (isMobile) { setIsOpen(true) } } },
        { command: ["Close filters", "Hide filters"], callback: () => { if (isMobile) { setIsOpen(false) } } },
        { command: ["Click filters"], callback: () => { if (isMobile) { setIsOpen((prev) => !prev) } } }
    ];
    function updateCommands(newCommands: {command: string[]; callback: () => void}[]) {
        newCommands.map((command) => commands.push(command));
    }
    /** only starts listening if the browser supports speech recognition */
    const { browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });
    useEffect(() => {
        if (browserSupportsSpeechRecognition) {
            SpeechRecognition.startListening({ continuous: true });
        }
    }, [browserSupportsSpeechRecognition]);

    /**
     * Adds resize handler to the window, checking to see when the page goes from desktop width to mobile, and toggling
     * the filters' visibility
     */
    useEffect(() => {
        // https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia
        const mediaQueryList = window.matchMedia("(width >= 768px)");
        function handleResize(mql: any) {
            // if the screen size goes beyond mobile, hide the mobile filters
            if (mql.matches) {
                setIsMobile(false);
                setIsOpen(false);
            } else {
                setIsMobile(true);
            }
        }
        handleResize(mediaQueryList);
        mediaQueryList.addEventListener("change", handleResize);
        return () => {
            mediaQueryList.removeEventListener("change", handleResize);
        }
    }, []);

    // https://medium.com/@libran.ankur/create-a-modal-dialog-component-using-portal-in-next-js-3eb1bccf63e4
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setIsOpen(false);
            }
        };
        // intellij is complaining about .contains() but it works fine
        const handleOutsideClick = (e: MouseEvent) => {
            if (modalRef.current && !modalRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        }
        if (isOpen) {
            document.addEventListener("keydown", handleKeyDown);
            document.addEventListener("mousedown", handleOutsideClick);
        }
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [isOpen, setIsOpen, modalRef]);

    return (
        <div className={styles["games-page"]}>
            {!isOpen &&
                <aside aria-label="Search Filters" className={styles["filters-container"]}>
                    <h2 className={styles["filters-heading"]}>Filters</h2>
                    <GameListFilters
                        searchFilter={searchFilter} disabilityFilter={disabilityFilter} genreFilter={genreFilter}
                        platformFilter={platformFilter} addVoiceCommands={updateCommands} isAdmin={isAdmin}
                    />
                </aside>
            }
            <div id="games-page-background" className={styles["flex-container"]}>
                <div className={styles["heading-container"]}>
                    <h1 className={styles["search-heading"]}>{results.length} results found</h1>
                    <button aria-label="Open filters" onClick={() => setIsOpen(true)} className={`${styles["primary-button"]} ${styles["show-filter-button"]}`}>
                        <FilterIcon color="var(--text-primary)" className={styles["filter-icon"]}/>
                        {isAdmin !== "/admin" && <p>Filter</p>}
                    </button>
                    {isAdmin === "/admin" && (
                        <button
                            aria-label="Add new game"
                            className={styles.addButton}
                            onClick={() => router.push("/admin/games/add")}
                        >
                            +
                        </button>
                    )}
                    {isOpen &&
                        <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} ref={modalRef}>
                            <FocusTrap focusTrapOptions={{ clickOutsideDeactivates: true, escapeDeactivates: true }}>
                                <div>
                                    <div className={styles["flex-row-container"]}>
                                        <h2 className={styles["filters-heading"]}>Filters</h2>
                                        <button aria-label="Close filters" onClick={() => setIsOpen(false)}>
                                            <CloseIcon className={styles["close-filter-icon"]} color="var(--purple-main)"/>
                                        </button>
                                    </div>
                                    <div className={styles["scrollable"]}>
                                        <GameListFilters
                                            searchFilter={searchFilter} disabilityFilter={disabilityFilter} genreFilter={genreFilter}
                                            platformFilter={platformFilter} addVoiceCommands={updateCommands} isAdmin={isAdmin}
                                        />
                                    </div>
                                    <button onClick={() => setIsOpen(false)} className={`${styles["primary-button"]} ${styles["apply-filter-button"]}`}>Close Filters</button>
                                </div>
                            </FocusTrap>
                        </Modal>
                    }
                </div>
                <ResultsList results={results} addVoiceCommands={updateCommands} isAdmin={isAdmin}/>
            </div>
        </div>
    );
}
export default GamePageContent;

// https://www.w3schools.com/react/react_portals.asp
interface ModalProps { isOpen: boolean; onClose: any; ref: RefObject<any>; children: any;}
function Modal({ isOpen, onClose, ref, children }: ModalProps) {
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