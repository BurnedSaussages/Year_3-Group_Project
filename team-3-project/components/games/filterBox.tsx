"use client";

import React, {useEffect, useId, useState} from "react";
import Select from "react-select";
import Fuse from "fuse.js";
import {useDebounce} from "use-debounce";
import { useRouter } from "next/navigation";
import Checkbox from "@/components/games/checkbox";
import RadioButton from "@/components/games/radioButton";
import styles from "@/styles/games.module.css";

/**
 * Utility type to get the filter's controller from a Fuse.js search
 */
type DisabilityCheckboxSetter = { name: string; setter: any; }

/**
 * List of disabilities for the filters to use
 */
const disabilities = ["cognitive", "hearing", "motor", "speech", "vision"];

/**
 * List of genres for the filters to use
 */
const genres = [
    "action", "adventure", "arcade", "board", "card", "casino", "casual", "educational", "music", "puzzle", "racing",
    "role playing", "simulation", "sports", "strategy", "trivia", "word"
];

/**
 * Option for the React Select component
 */
interface Option { value: string; label: string; }

/**
 * Entire list of genres for the genre Select, including "Any Genre"
 */
let options: Array<Option> = [{value: "", label: "Any Genre"}];
genres.map((genre: string) => options.push({value: genre, label: toSentenceCase(genre)}));

/**
 * Props for the FilterBox component
 */
export interface FilterBoxProps {
    searchFilter: string;
    disabilityFilter: string;
    genreFilter: string;
    platformFilter: string;
    sort: string;
    addVoiceCommands: any;
    isAdmin: string;
}

/**
 * Sidebar for filtering the list of games, which changes style to a dialog box on mobile. Automatically handles the
 * resize event, swapping out the "shown-filters" class for "hidden-filters" when the screen width is less than 768px.
 *
 * Fully voice-controlled, which is handled by its parent (the GamePageContent component).
 * @param {string} searchFilter - which search term (if any) is applied (e.g. "shrek")
 * @param {string} disabilityFilter - which disability filters are applied (e.g. "vision")
 * @param {string} genreFilter - which genre filter (if any) is applied (e.g. "arcade")
 * @param {string} platformFilter - which platform filter (if any) is applied (e.g. "ios")
 * @param {string} sort - which sort is applied (default is "rating")
 * @param {any} addVoiceCommands - function to add the filter-specific voice commands to GamePageContent
 * @param {string} isAdmin - string to append to the start of a route (either "" or "/admin", depending on the user's role)
 * @returns rendered FilterBox component, with the filter checkboxes already ticked
 * @example
 * // returns FilterBox with hearing-checkbox and motor-checkbox ticked
 * <FilterBox searchFilter="" disabilityFilter="hearing+motor" genreFilter="" platformFilter=""
 * sort="rating" addVoiceCommands={placeholderFunctionName} isAdmin=""/>
 */
export default function FilterBox(
    {searchFilter, disabilityFilter, genreFilter, platformFilter, sort, addVoiceCommands, isAdmin }
    : FilterBoxProps) {
    const router = useRouter();

    // genre select ids, variables, and handlers
    const genreSelectId = useId();
    const genreLabelId = useId();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const onMenuOpen = () => setIsMenuOpen(true);
    const onMenuClose = () => setIsMenuOpen(false);

    // state variables, debounce, and useEffect from:
    // https://medium.com/@roman_j/mastering-state-in-next-js-app-router-with-url-query-parameters-a-practical-guide-03939921d09c
    // filter state variables
    const [searchQuery, setSearchQuery] = useState(searchFilter);
    const [cognitiveChecked, setCognitiveChecked] = useState(isFiltered("cognitive", disabilityFilter));
    const [hearingChecked, setHearingChecked] = useState(isFiltered("hearing", disabilityFilter));
    const [motorChecked, setMotorChecked] = useState(isFiltered("motor", disabilityFilter));
    const [speechChecked, setSpeechChecked] = useState(isFiltered("speech", disabilityFilter));
    const [visionChecked, setVisionChecked] = useState(isFiltered("vision", disabilityFilter));
    const [genreSelected, setGenreSelected] = useState<Option>({value: genreFilter, label: genreFilter!="" ? toSentenceCase(genreFilter) : "Any Genre"})
    const [platform, setPlatform] = useState(platformFilter);

    // debounced state variables, to prevent the database from being overloaded with queries
    const [debouncedSearch] = useDebounce(searchQuery, 1000);
    const [debouncedCognitive] = useDebounce(cognitiveChecked, 1000);
    const [debouncedHearing] = useDebounce(hearingChecked, 1000);
    const [debouncedMotor] = useDebounce(motorChecked, 1000);
    const [debouncedSpeech] = useDebounce(speechChecked, 1000);
    const [debouncedVision] = useDebounce(visionChecked, 1000);
    const [debouncedGenre] = useDebounce(genreSelected, 1000);
    const [debouncedPlatform] = useDebounce(platform, 1000);

    // fuse instance to improve filtering with voice commands
    const filterFuse = getFilterFuse(disabilities,
        [setCognitiveChecked, setHearingChecked, setMotorChecked, setSpeechChecked, setVisionChecked]
    );

    // voice commands to control all the filters
    const commands = [
        {
            command: ["Search *", "Search for *", "Search by *"],
            callback: (gameTitle: string) => { console.log(gameTitle); setSearchQuery(gameTitle);}
        },
        {
            command: ["Clear search", "Remove search"],
            callback: () => setSearchQuery("")
        },
        {
            command: ["Filter (by) *", "Select (filter) * (filter)", "Add * filter", "Add filter *", "Check (filter) * (filter)"],
            callback: (filterName: string) => applyFilter(filterName, true)
        },
        {
            command: ["Unselect (filter) * (filter)", "Remove * filter", "Remove filter *", "Uncheck (filter) * (filter)"],
            callback: (filterName: string) => applyFilter(filterName, false)
        },
        {
            command: ["Open genre(s) (category)", "Click genre(s) (category)", "Show genre(s) (category)"],
            callback: () => setIsMenuOpen(true)
        },
        {
            command: ["Click (genre) * (genre) (category)", "Select (genre) * (genre) (category)"],
            callback: (g: string) => selectGenreOption(g)
        },
        {
            command: ["Close genre(s) (category)", "Hide genre(s) (category)"],
            callback: () => setIsMenuOpen(false)
        },
        {
            command: ["Filter (by) any platform (category)", "Clear platform (category) (filter(s))", "Select any platform (category)", "Click any platform (category)"],
            callback: () => setPlatform("")
        },
        {
            command: ["Filter (by) Android (platform) (category)", "Select Android (platform) (category) (filter)", "Click Android (platform) (category) (filter)"],
            callback: () => setPlatform("android")
        },
        {
            command: ["Filter (by) iOS (platform) (category)", "Select iOS (platform) (category) (filter)", "Click iOS (platform) (category) (filter)"],
            callback: () => setPlatform("ios")
        },
        {
            command: "Clear (all) filters",
            callback: () => clearFilters()
        }
    ];
    // adds the commands to the list provided by the parent component (GamePageContent)
    addVoiceCommands(commands);

    // structure of the useEffect from: (but the example code Did Not Work, so i had to change all the if statements to
    // stop them from constantly spamming the server)
    // https://medium.com/@roman_j/mastering-state-in-next-js-app-router-with-url-query-parameters-a-practical-guide-03939921d09c
    useEffect(() => {
            let query = "";
            let paramsChanged = false;

            // turning all the checkbox values into a string to put in the URL
            let newDisabilities: string[] = [];
            if (debouncedCognitive) { newDisabilities.push("cognitive"); }
            if (debouncedHearing) { newDisabilities.push("hearing"); }
            if (debouncedMotor) { newDisabilities.push("motor"); }
            if (debouncedSpeech) { newDisabilities.push("speech"); }
            if (debouncedVision) { newDisabilities.push("vision"); }
            const newDisabilityString = newDisabilities.join("+");

            // updates the filters if any of the values change (after one second, with the debounce)
            if (searchFilter != debouncedSearch || disabilityFilter != newDisabilityString || genreFilter != debouncedGenre.value
                || platformFilter != debouncedPlatform) {
                if (debouncedSearch != "") {
                    query = addSearchQueryConnector(query);
                    query = query.concat(`query=${debouncedSearch}`);
                }
                if (newDisabilityString != "") {
                    query = addSearchQueryConnector(query);
                    query = query.concat(`disability=${newDisabilities.join("+")}`);
                }
                if (debouncedGenre.value != "") {
                    query = addSearchQueryConnector(query);
                    query = query.concat(`genre=${debouncedGenre.value}`);
                }
                if (debouncedPlatform != "") {
                    query = addSearchQueryConnector(query);
                    query = query.concat(`platform=${debouncedPlatform}`);
                }
                paramsChanged = true;
            }

            // sort is handled in GamePageContent, so it remains static for this function
            query = addSearchQueryConnector(query);
            query = query.concat(`sort=${sort}`);

            // only updates the URL parameters if the filters are different
            if (paramsChanged) {
                router.replace(`${isAdmin}/games${query}`);
            }
        }, [searchFilter, debouncedSearch, disabilityFilter, debouncedCognitive, debouncedHearing, debouncedMotor,
            debouncedSpeech, debouncedVision, genreFilter, debouncedGenre, platformFilter, debouncedPlatform, router]
    );

    /**
     * Local function to identify the filter checkbox that the user asked for, and sets the connected state variable to
     * be checked or unchecked
     * @param {string} filterName - name of the filter said by the user
     * @param {boolean} value - whether the filter should be checked or unchecked
     * @example
     * // sets the checkbox with the id "hearing-checkbox" to checked
     * applyFilter("hearing", true);
     */
    function applyFilter(filterName: string, value: boolean) {
        const possibleMatches = filterFuse.search(filterName);
        if (possibleMatches.length > 0) {
            possibleMatches[0].item.setter(value);
        }
    }

    /**
     * Local function to find the genre option that the user asked for, and set it as the selected option
     * @param {string} genreName - name of the genre said by the user
     * @example
     * // sets the selected genre to be {value: "puzzle", label: "Puzzle"}
     * selectGenreOption("puzzle")
     */
    function selectGenreOption(genreName: string) {
        // Any Genre is not in the list of genres (defined at the top of the file), so it has to be checked separately
        if (genreName.toLowerCase().includes("any")) {
            setGenreSelected({value: "", label: "Any Genre"});
        } else if (genres.includes(genreName.toLowerCase())) {
            setGenreSelected({value: genreName, label: toSentenceCase(genreName)});
        }
        // always closes the dropdown once an option is selected
        setIsMenuOpen(false);
    }

    /**
     * Local function to clear the values of all the filter state variables, which also resets the URL
     */
    function clearFilters() {
        setSearchQuery("");
        setCognitiveChecked(false);
        setHearingChecked(false);
        setMotorChecked(false);
        setSpeechChecked(false);
        setVisionChecked(false);
        setGenreSelected({value: "", label: "Any Genre"});
        setPlatform("");
    }

    return (
        <div>
            <label className={styles["filters-title"]} id="search-label" htmlFor="search-input">Search Games</label>
            <input className={styles["search-input"]} value={searchQuery} type="text" id="search-input" aria-labelledby="search-label"
                   onChange={(e) => setSearchQuery(e.target.value)}  placeholder="Game title..."/>
            <fieldset>
                <legend className={styles["filters-title"]}>Disability Category</legend>
                <Checkbox value="cognitive" checked={cognitiveChecked} setChecked={setCognitiveChecked}/>
                <Checkbox value="hearing" checked={hearingChecked} setChecked={setHearingChecked}/>
                <Checkbox value="motor" checked={motorChecked} setChecked={setMotorChecked}/>
                <Checkbox value="speech" checked={speechChecked} setChecked={setSpeechChecked}/>
                <Checkbox value="vision" checked={visionChecked} setChecked={setVisionChecked}/>
            </fieldset>
            <label id={genreLabelId} htmlFor={genreSelectId} className={styles["filters-title"]}>Genre Category</label>
            {/* instanceId from this: (because it kept giving a Hydration Error) */}
            {/* https://stackoverflow.com/questions/61290173/react-select-how-do-i-resolve-warning-prop-id-did-not-match */}
            <Select
                inputId={genreSelectId}
                instanceId={`${genreSelectId}-instance`}
                aria-labelledby={genreLabelId}
                value={genreSelected}
                onChange={(option) => setGenreSelected({value: option!.value, label: option!.label})}
                menuIsOpen={isMenuOpen}
                onMenuOpen={onMenuOpen}
                onMenuClose={onMenuClose}
                options={options}
                aria-label="Game genre selector"
                unstyled={true}
                isSearchable={false}
                classNames={{
                    control: (state) => state.isFocused ? styles["filters-select-focus"] : styles["filters-select"],
                    option: (state) => state.isFocused ? styles["filters-option-focus"] : styles["filters-option"],
                }}
            />
            <fieldset>
                <legend className={styles["filters-title"]}>Platform Category</legend>
                <RadioButton value="" group="platform" checked={platform==""} text="Any" onChange={setPlatform}/>
                <RadioButton value="android" group="platform" checked={platform.toLowerCase()=="android"} text="Android" onChange={setPlatform}/>
                <RadioButton value="ios" group="platform" checked={platform.toLowerCase()=="ios"} text="iOS" onChange={setPlatform}/>
            </fieldset>
        </div>
    );
}

/**
 * Checks if the filter provided is in the list of filters from the search URL, to determine if a checkbox should be
 * checked by default
 * @param {string} name - name of the filter to check
 * @param {string?} filter - which filters are applied from this filter's category (e.g. disability)
 * @returns {boolean} value of defaultChecked for the filter's checkbox
 * @example
 * // returns false
 * isFiltered("hearing", "cognitive+vision");
 */
function isFiltered(name: string, filter?: string): boolean {
    return filter!=null && filter.toLowerCase().includes(name.toLowerCase());
}

/**
 * Utility function to make the first letter in a string uppercase and the rest of the letters lowercase. Mostly used to
 * turn the lowercase filter name into a format presentable for the user
 * @param {string} words - the string to turn into sentence case
 * @returns {string} the uppercase first letter and lowercase other letters as a single string
 * @example
 * // returns "Vision"
 * toSentenceCase("vision");
 */
export function toSentenceCase(words: string): string {
    let x = words.slice(0, 1).toUpperCase();
    let y = words.slice(1).toLowerCase();
    return x+y;
}

/**
 * Creates a Fuse instance to return the checkbox id for a specific filter, using the list of disabilities to create a
 * list of filter names and checkboxes, with the custom FilterCheckboxID type defined at the top of the page.
 *
 * This is needed because the voice recognition kept thinking I was saying "here ring" instead of "hearing"
 * @param {string[]} disabilities - the list of disability categories
 * @param {any[]} setters - state setters
 * @returns {Fuse<DisabilityCheckboxSetter>} the Fuse instance that applyFilter() will use to tick the right checkbox
 */
function getFilterFuse(disabilities: string[], setters: any[]): Fuse<DisabilityCheckboxSetter> {
    let filters: DisabilityCheckboxSetter[] = [];
    for (let i in disabilities) {
        filters.push({name: disabilities[i], setter: setters[i]});
    }
    return new Fuse<DisabilityCheckboxSetter>(filters, {keys: ["name"], threshold: 0.4});
}

/**
 * Utility function to put the right separator between each section of the URL query. This code was repeated in
 * each section of the useEffect, so it was abstracted out into its own function to tidy up the code and make
 * it clearer to understand
 * @param {string} query - the initial URL query string
 * @returns {string} the same query with "?" or "+" appended to it
 * @example
 * // returns "?"
 * addQueryConnector("")
 * @example
 * // returns "?disability=vision+"
 * addQueryConnector("?disability=vision")
 */
export function addSearchQueryConnector(query: string): string {
    if (!query.includes("?")) {
        query = query.concat("?");
    } else {
        query = query.concat("&");
    }
    return query;
}