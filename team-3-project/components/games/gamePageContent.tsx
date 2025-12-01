"use client";

import React, {useEffect, useId, useRef, useState} from "react";
import SpeechRecognition, {useSpeechRecognition} from "react-speech-recognition";
import Select from "react-select";
import FocusTrap from "focus-trap-react";
import {useRouter} from "next/navigation";
import FilterBox, {addSearchQueryConnector} from "@/components/games/filterBox";
import ResultsList from "@/components/games/resultsList";
import ModalDialog from "@/components/games/modalDialog";
import FilterIcon from "@/components/icons/filterIcon";
import CloseIcon from "@/components/icons/closeIcon";
import {GameOverview} from "@/app/lib/definitions";
import styles from "@/styles/games.module.css";

/**
 * Options for the Select component (from React Select)
 * value: Select value in the back end and the sort parameter in the URL
 * label: presented to the users
 */
interface Option { value: string; label: string; }

/**
 * All the sort options for the sortSelectId Select
 */
const sortOptions: Array<Option> = [
    {value: "rating", label: "Highly Rated"},
    {value: "reviews", label: "Most Reviewed"},
    {value: "recent", label: "Recently Added"},
    {value: "a-z", label: "A to Z"},
    {value: "z-a", label: "Z to A"}
];

/**
 * Returns an option from sortOptions based on the string provided
 * (either from a click event changing the value or a voice command)
 * A sort Option must always be selected, so it returns the first Option as a default ("rating", "Highly Rated")
 * @param {string} value - text matching either the label or value of a sort Option
 * @returns {Option}
 */
function getSortOption(value: string): Option {
    value = value.toLowerCase();
    for (const option of sortOptions) {
        if (option.value == value || option.label.toLowerCase() == value) {
            return option;
        }
    }
    return sortOptions.at(0)!;
}

/**
 * Props for the GamePageContent component
 */
interface GamePageContentProps {
    results: GameOverview[],
    searchFilter: string,
    disabilityFilter: string,
    genreFilter: string,
    platformFilter: string,
    sort: string,
    isAdmin: string
}

/**
 * Container component to hold all the client-side logic in one place, including the voice commands. Returns the
 * following components: FilterBox and ResultsList. Also contains a modal dialog for the mobile filters.
 * @param {GameOverview[]} results - list of games from the database to pass to ResultsList
 * @param {string} searchFilter - search term to filter the game titles, to pass to FilterBox
 * @param {string} disabilityFilter - which (if any) disabilities are selected, to pass to FilterBox
 * @param {string} genreFilter - which (if any) genre is selected, to pass to FilterBox
 * @param {string} platformFilter - which (if any) platforms are selected, to pass to FilterBox
 * @param {string} sort - which sort option is selected, to set the state of sortSelectId and pass to FilterBox
 * @param {string} isAdmin - string to append to the start of a route (either "" or "/admin", depending on the user's role)
 * @returns the rendered Game Page and all child components
 */
const GamePageContent: React.FC<GamePageContentProps> = (
    {results, searchFilter, disabilityFilter, genreFilter, platformFilter, sort, isAdmin}
) => {
    const router = useRouter();

    // modal dialog id and variables
    const [isMobile, setIsMobile] = useState(false);
    const modalRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);

    // sort select id, variables, and handlers
    const sortSelectId = useId();
    const [sortSelected, setSortSelected] = useState(getSortOption(sort));
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const onMenuOpen = () => setIsMenuOpen(true);
    const onMenuClose = () => setIsMenuOpen(false);

    // setting the voice commands to set the sort order and open the filters dialog on mobile
    // the rest of the commands will be added by FilterBox and ResultsList
    const commands = [
        {
            command: ["Open sort (options)", "Click sort (options)", "Show sort (options)"],
            callback: () => setIsMenuOpen(true)
        },
        {
            command: ["Click (sort (by)) * (sort) (option)", "Select (sort (by)) * (sort) (option)", "Sort (games) (by) *"],
            callback: (sortName: string) => { setSortSelected(getSortOption(sortName)); setIsMenuOpen(false); }
        },
        {
            command: ["Close sort (options)", "Hide sort (options)"],
            callback: () => setIsMenuOpen(false)
        },
        {
            command: ["Open filters", "Show filters"],
            callback: () => { if (isMobile) { setIsOpen(true) } }
        },
        {
            command: ["Close filters", "Hide filters"],
            callback: () => { if (isMobile) { setIsOpen(false) } }
        },
        {
            command: ["Click filters"],
            callback: () => { if (isMobile) { setIsOpen((prev) => !prev) } }
        }
    ];

    /**
     * Local function to pass to the child components that adds their voice commands to GamePageContent's list, so that
     * there only needs to be one instance of SpeechRecognition running at a time
     * @param {{command: string[], callback: () => void}[]} newCommands - component-specific commands to add
     */
    function updateCommands(newCommands: {command: string[]; callback: () => void}[]) {
        newCommands.map((command) => commands.push(command));
    }

    // only starts listening if the browser supports speech recognition
    const { browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });
    useEffect(() => {
        if (browserSupportsSpeechRecognition) {
            SpeechRecognition.startListening({ continuous: true });
        }
    }, [browserSupportsSpeechRecognition]);

    // adds resize handler to the window, checking to see when the page goes from desktop width to mobile, and toggling
    // the filters' visibility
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
    // adds a keydown and click handler to the window, to close the mobile filters dialog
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

    // when the sort Option is changed, it recreates the URL query to get the updated results from the database
    useEffect(() => {
        let query = `${isAdmin}/games`;
        if (searchFilter!="") {
            query = addSearchQueryConnector(query);
            query = query.concat(`query=${searchFilter}`);
        }
        if (disabilityFilter!="") {
            query = addSearchQueryConnector(query);
            query = query.concat(`disability=${disabilityFilter}`);
        }
        if (genreFilter!="") {
            query = addSearchQueryConnector(query);
            query = query.concat(`genre=${genreFilter}`);
        }
        if (platformFilter!="") {
            query = addSearchQueryConnector(query);
            query = query.concat(`platform=${platformFilter}`);
        }
        if (sort != sortSelected.value) {
            query = addSearchQueryConnector(query);
            router.replace(`${query}sort=${sortSelected.value}`);
        }
    }, [searchFilter, disabilityFilter, genreFilter, platformFilter, sort, sortSelected]);

    return (
        <div className={styles["games-page"]}>
            {/* desktop filters are only displayed when the mobile filters dialog is closed */}
            {!isOpen &&
                <aside aria-label="Search Filters" className={styles["filters-container"]}>
                    <h2 className={styles["filters-heading"]}>Filters</h2>
                    <FilterBox
                        searchFilter={searchFilter} disabilityFilter={disabilityFilter} genreFilter={genreFilter}
                        platformFilter={platformFilter} sort={sort} addVoiceCommands={updateCommands} isAdmin={isAdmin}
                    />
                </aside>
            }
            <div id="games-page-background" className={styles["flex-container"]}>
                <div className={styles["heading-container"]}>
                    <h1 className={styles["search-heading"]}>{results.length} results found</h1>
                    {/* depending on the size of the page, these buttons with either be displayed next to, or below the
                    results heading */}
                    <div className={styles["heading-buttons-container"]}>
                        {/* only shown on small screens */}
                        <button aria-label="Open filters" onClick={() => setIsOpen(true)} className={`${styles["primary-button"]} ${styles["show-filter-button"]}`}>
                            <FilterIcon color="var(--text-primary)" className={styles["filter-icon"]}/>
                            <p>Filter</p>
                        </button>
                        {/* Select component from https://react-select.com/home */}
                        <Select
                            inputId={sortSelectId}
                            instanceId={`${sortSelectId}-instance`}
                            value={sortSelected}
                            onChange={(option) => setSortSelected({value: option!.value, label: option!.label})}
                            menuIsOpen={isMenuOpen}
                            onMenuOpen={onMenuOpen}
                            onMenuClose={onMenuClose}
                            options={sortOptions}
                            aria-label="Sort games selector"
                            unstyled={true}
                            isSearchable={false}
                            classNames={{
                                control: (state) => state.isFocused ? styles["sort-select-focus"] : styles["sort-select"],
                                option: (state) => state.isFocused ? styles["sort-option-focus"] : styles["sort-option"],
                            }}
                        />
                        {/* add button is only displayed if the user is an admin */}
                        {isAdmin === "/admin" && (
                            <button
                                aria-label="Add new game"
                                className={styles.addButton}
                                onClick={() => router.push("/admin/games/add")}
                            >
                                +
                            </button>
                        )}
                    </div>
                    {/* the mobile filters dialog contains another instance of FilterBox, but only one is on the page at
                     any given time, to avoid messing with the state */}
                    {isOpen &&
                        <ModalDialog isOpen={isOpen} onClose={() => setIsOpen(false)} ref={modalRef}>
                            <FocusTrap focusTrapOptions={{ clickOutsideDeactivates: true, escapeDeactivates: true }}>
                                <div>
                                    <div className={styles["flex-row-container"]}>
                                        <h2 className={styles["filters-heading"]}>Filters</h2>
                                        <button aria-label="Close filters" onClick={() => setIsOpen(false)}>
                                            <CloseIcon className={styles["close-filter-icon"]} color="var(--purple-main)"/>
                                        </button>
                                    </div>
                                    {/* the heading and close button at the bottom are always visible, and the filters inside scroll to fit */}
                                    <div className={styles["scrollable"]}>
                                        <FilterBox
                                            searchFilter={searchFilter} disabilityFilter={disabilityFilter} genreFilter={genreFilter}
                                            platformFilter={platformFilter} sort={sort} addVoiceCommands={updateCommands} isAdmin={isAdmin}
                                        />
                                    </div>
                                    <button onClick={() => setIsOpen(false)} className={`${styles["primary-button"]} ${styles["apply-filter-button"]}`}>Close Filters</button>
                                </div>
                            </FocusTrap>
                        </ModalDialog>
                    }
                </div>
                <ResultsList results={results} addVoiceCommands={updateCommands} isAdmin={isAdmin}/>
            </div>
        </div>
    );
}
export default GamePageContent;