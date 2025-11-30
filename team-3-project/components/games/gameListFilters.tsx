// https://medium.com/@roman_j/mastering-state-in-next-js-app-router-with-url-query-parameters-a-practical-guide-03939921d09c

"use client";

import React, {useState, useEffect, useId} from "react";
import Select, {SingleValue, AriaOnFocus} from "react-select";
import Fuse from "fuse.js";
import { useDebounce } from "use-debounce";
import {toSentenceCase} from "@/components/games/filterBox";
import {useRouter} from "next/navigation";
import styles from "@/styles/games.module.css";

export type GameFilter = { search: string; disability: string; genre: string; platform: string; sort: string }

/**
 * Utility type to get the filter's controller from a Fuse.js search
 */
type DisabilityCheckboxSetter = { name: string; setter: any; }

/**
 * List of disabilities for the filters to use
 */
const disabilities = ["cognitive", "hearing", "motor", "speech", "vision"];

const genres = [
    "action", "adventure", "arcade", "board", "card", "casino", "casual", "educational", "music", "puzzle", "racing",
    "role playing", "simulation", "sports", "strategy", "trivia", "word"
];
interface Option { value: string; label: string; }
let options: Array<Option> = [{value: "", label: "Any Genre"}];
genres.map((genre: string) => options.push({value: genre, label: toSentenceCase(genre)}));

export interface GameListFiltersProps { searchFilter: string; disabilityFilter: string; genreFilter: string; platformFilter: string; sort: string; addVoiceCommands: any; isAdmin: string }
const GameListFilters: React.FC<GameListFiltersProps> = ({searchFilter, disabilityFilter, genreFilter, platformFilter, sort, addVoiceCommands, isAdmin })  => {
    const router = useRouter();
    const genreSelectId = useId();
    const genreLabelId = useId();

    const [genreOpen, setGenreOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [ariaFocusMessage, setAriaFocusMessage] = useState("");

    const [searchQuery, setSearchQuery] = useState(searchFilter);
    const [cognitiveChecked, setCognitiveChecked] = useState(isFiltered("cognitive", disabilityFilter));
    const [hearingChecked, setHearingChecked] = useState(isFiltered("hearing", disabilityFilter));
    const [motorChecked, setMotorChecked] = useState(isFiltered("motor", disabilityFilter));
    const [speechChecked, setSpeechChecked] = useState(isFiltered("speech", disabilityFilter));
    const [visionChecked, setVisionChecked] = useState(isFiltered("vision", disabilityFilter));
    const [genre, setGenre] = useState(genreFilter);
    const [selectedOption, setSelectedOption] = useState<Option>({value: genreFilter, label: genreFilter!="" ? toSentenceCase(genreFilter) : "Any Genre"})
    const [platform, setPlatform] = useState(platformFilter);

    const [debouncedSearch] = useDebounce(searchQuery, 1000);
    const [debouncedCognitive] = useDebounce(cognitiveChecked, 1000);
    const [debouncedHearing] = useDebounce(hearingChecked, 1000);
    const [debouncedMotor] = useDebounce(motorChecked, 1000);
    const [debouncedSpeech] = useDebounce(speechChecked, 1000);
    const [debouncedVision] = useDebounce(visionChecked, 1000);
    const [debouncedGenre] = useDebounce(selectedOption, 1000);
    const [debouncedPlatform] = useDebounce(platform, 1000);

    const filterFuse = getFilterFuse(disabilities,
        [setCognitiveChecked, setHearingChecked, setMotorChecked, setSpeechChecked, setVisionChecked]
    );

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
    addVoiceCommands(commands);

    useEffect(() => {
        let query = "";
        let paramsChanged = false;
        let newDisabilities: string[] = [];

        if (debouncedCognitive) { newDisabilities.push("cognitive"); }
        if (debouncedHearing) { newDisabilities.push("hearing"); }
        if (debouncedMotor) { newDisabilities.push("motor"); }
        if (debouncedSpeech) { newDisabilities.push("speech"); }
        if (debouncedVision) { newDisabilities.push("vision"); }

        const newDisabilityString = newDisabilities.join("+");

        if (searchFilter != debouncedSearch || disabilityFilter != newDisabilityString || genreFilter != debouncedGenre.value
            || platformFilter != debouncedPlatform) {
            if (debouncedSearch != "") {
                if (!query.includes("?")) { query = query.concat("?"); }
                else { query = query.concat("&"); }
                query = query.concat(`query=${debouncedSearch}`);
            }
            if (newDisabilityString != "") {
                if (!query.includes("?")) { query = query.concat("?"); }
                else { query = query.concat("&"); }
                query = query.concat(`disability=${newDisabilities.join("+")}`);
            }
            if (debouncedGenre.value != "") {
                if (!query.includes("?")) { query = query.concat("?"); }
                else { query = query.concat("&"); }
                query = query.concat(`genre=${debouncedGenre.value}`);
            }
            if (debouncedPlatform != "") {
                if (!query.includes("?")) { query = query.concat("?"); }
                else { query = query.concat("&"); }
                query = query.concat(`platform=${debouncedPlatform}`);
            }
            paramsChanged = true;
        }

        if (!query.includes("?")) { query = query.concat("?"); }
        else { query = query.concat("&"); }
        query = query.concat(`sort=${sort}`);

        if (paramsChanged) {
            router.replace(`${isAdmin}/games${query}`);
        }
    }, [searchFilter, debouncedSearch, disabilityFilter, debouncedCognitive, debouncedHearing, debouncedMotor,
        debouncedSpeech, debouncedVision, genreFilter, debouncedGenre, platformFilter, debouncedPlatform, router]
    );

    const onMenuOpen = () => setIsMenuOpen(true);
    const onMenuClose = () => setIsMenuOpen(false);
    // const onFocus: AriaOnFocus<Option> = ({ focused }) => {
    //     const msg = `You are currently focused on option ${focused.label}`;
    //     setAriaFocusMessage(msg);
    //     return msg;
    // };

    /**
     * Local function to identify the filter checkbox that the user asked for, and clicks it to apply/remove the filter
     * @param {string} filterName - name of the filter said by the user
     * @param {boolean} value - whether the filter should be checked or unchecked
     * @example
     * // clicks the checkbox with the id "hearingCheckbox"
     * applyFilter("hearing");
     */
    function applyFilter(filterName: string, value: boolean) {
        const possibleMatches = filterFuse.search(filterName);
        console.log(filterName);
        if (possibleMatches.length > 0) {
            possibleMatches[0].item.setter(value);
        }
    }

    function selectGenreOption(g: string) {
        console.log(g);
        if (g.toLowerCase().includes("any")) {
            setSelectedOption({value: "", label: "Any Genre"});
        } else if (genres.includes(g.toLowerCase())) {
            setSelectedOption({value: g, label: toSentenceCase(g)});
        }
        setIsMenuOpen(false);
    }

    function clearFilters() {
        setSearchQuery("");
        setCognitiveChecked(false);
        setHearingChecked(false);
        setMotorChecked(false);
        setSpeechChecked(false);
        setVisionChecked(false);
        setSelectedOption({value: "", label: "Any Genre"});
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
                // ariaLiveMessages={{onFocus,}}
                value={selectedOption}
                onChange={(option) => setSelectedOption({value: option!.value, label: option!.label})}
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
export default GameListFilters;

function isFiltered(name: string, filter?: string): boolean {
    return filter!=null && filter.toLowerCase().includes(name.toLowerCase());
}

interface CheckboxProps { value: string; checked: boolean; setChecked: any}
function Checkbox({value, checked, setChecked}: CheckboxProps) {
    return (
        <div className={styles["checkbox"]}>
            <input type="checkbox" id={`${value}-checkbox`} name={`${value}-checkbox`} checked={checked} onChange={(e) => setChecked(e.target.checked)}/>
            <label htmlFor={`${value}-checkbox`}>{toSentenceCase(value)}</label>
        </div>
    );
}

interface RadioButtonProps { value: string; group: string; checked: boolean; onChange: any; text?: string}
function RadioButton({value, group, checked, onChange, text=value}: RadioButtonProps) {
    return (
        <div className={styles["radio-button"]}>
            <input type="radio" name={group} value={value} id={`${value}-${group}-radio`} checked={checked} onChange={() => onChange(value)}/>
            <label htmlFor={`${value}-${group}-radio`}>{text}</label>
        </div>
    )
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