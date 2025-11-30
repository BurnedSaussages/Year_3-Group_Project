"use client";

import {ChangeEvent, useEffect, useState} from "react";
import { useRouter } from "next/navigation";
import Form from "next/form";
// import Checkbox from "@/components/games/checkbox";
import CloseIcon from "@/components/icons/closeIcon";
import styles from "@/styles/games.module.css";

/**
 * List of disabilities for the filters to use
 */
const disabilities = ["cognitive", "hearing", "motor", "speech", "vision"];
const genres = [
    "action", "adventure", "arcade", "board", "card", "casino", "casual", "educational", "music", "puzzle", "racing",
    "role playing", "simulation", "sports", "strategy", "trivia", "word"
];

/**
 * Props for the FilterBox component
 */
interface FilterBoxProps { disabilityFilter?: string; genreFilter: string, isAdmin: string }

/**
 * Sidebar for filtering the list of games, which changes style to a dialog box on mobile. Automatically handles the
 * resize event, swapping out the "shown-filters" class for "hidden-filters" when the screen width is less than 768px.
 *
 * Fully voice-controlled, which is handled by its parent (the GamePageContent component).
 * @param disabilityFilter - which disability filters are applied (e.g. "vision")
 * @param genreFilter - which genre filter (if any) is applied (e.g. "arcade")
 * @returns rendered FilterBox component, with the filter checkboxes already ticked
 * @example
 * // returns FilterBox with hearing-checkbox and motor-checkbox ticked
 * <FilterBox disabilityFilter="hearing+motor" genreFilter="puzzle"/>
 */
export default function FilterBox({disabilityFilter, genreFilter, isAdmin}: FilterBoxProps) {
    const router = useRouter();
    console.log(genreFilter);
    // const [genreSelected, setGenreSelected] = useState(genreFilter);
    // const handleSelectChange = (event: ChangeEvent<HTMLSelectElement>) => {
    //     setGenreSelected(event.target.value);
    //     console.log(genreSelected);
    // }
    /**
     * Adds resize handler to the window, checking to see when the page goes from desktop width to mobile, and toggling
     * the filters' visibility
     */
    useEffect(() => {
        // https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia
        const mediaQueryList = window.matchMedia("(width >= 768px)");
        function handleResize(mql: any) {
            if (mql.matches) {
                showHideFilters("show")
            } else {
                showHideFilters("hide");
            }
        }
        handleResize(mediaQueryList);
        mediaQueryList.addEventListener("change", handleResize);
        return () => {
            mediaQueryList.removeEventListener("change", handleResize);
        }
    }, []);

    /**
     * Dynamically updates the search results with a new query each time a filter is changed
     * @param {FormData} formData - which checkbox filters are selected
     */
    async function applyFilters(formData: FormData) {
        const disability = constructDisabilityQuery(formData);
        const genre = formData.get("genre");
        let query = "";
        if (disability!="") {
            if (query=="") {query = query.concat("?");}
            else {query = query.concat("&");}
            query = query.concat(`disability=${disability}`);
        }
        if (genre!=null && genre!="") {
            if (query=="") {query = query.concat("?");}
            else {query = query.concat("&");}
            query = query.concat(`genre=${genre}`);
        }
        console.log(disability);
        router.push(`${isAdmin}/games${query}`);
    }
    return (
        // <Form id="filter-box" action={applyFilters} className={`${styles["filters-container"]} ${styles["shown-filters"]}`}>
        //     <div className={styles["flex-row-container"]}>
        //         <h2 className={styles["filters-heading"]}>Search Filters</h2>
        //         <button aria-hidden={true} aria-label="Close filters" onClick={() => showHideFilters("hide")}><CloseIcon className={styles["close-filter-icon"]} color="var(--purple-main)"/></button>
        //     </div>
        //     <div className={styles["filters-content"]}>
        //         <p className={styles["filters-title"]}>Disability Category</p>
        //         <ul>
        //             {disabilities.map((disability: string) => (
        //                 <li key={disability}>
        //                     <Checkbox id={`${disability}Checkbox`} text={toSentenceCase(disability)} defaultChecked={isFiltered(disability, disabilityFilter)}/>
        //                 </li>
        //             ))}
        //         </ul>
        //     </div>
        //     <button onClick={() => showHideFilters("hide")} className={`${styles["primary-button"]} ${styles["apply-filter-button"]}`}>Apply Filters</button>
        // </Form>
        <Form id="filter-box" action={applyFilters} className={styles["filters-container"]}>
            <h2 className={styles["filters-heading"]}>Search Filters</h2>
            <fieldset name="disability">
                <legend className={styles["filters-title"]}>Disability Category</legend>
                {disabilities.map((disability) => (
                    <Checkbox key={disability} value={disability} checked={isFiltered(disability, disabilityFilter)}/>
                ))}
            </fieldset>
            <label htmlFor="genre-select">Genre Category</label>
            <select id="genre-select" name="genre" defaultValue={genreFilter}>
                <option value="">Any Genre</option>
                {genres.map((genre: string) => (
                    <option key={genre} value={genre}>{toSentenceCase(genre)}</option>
                ))}
            </select>
            <button type="submit" className={styles["primary-button"]}>Apply Filters</button>
        </Form>
    );
}

interface CheckboxProps { value: string; checked?: boolean; }
function Checkbox({value, checked=false}: CheckboxProps) {
    return (
        <div>
            <input type="checkbox" id={`${value}-checkbox`} name={`${value}-checkbox`} defaultChecked={checked}/>
            <label htmlFor={`${value}-checkbox`}>{toSentenceCase(value)}</label>
        </div>
    );
}

interface RadioButtonProps { value: string; group: string; checked?:boolean; }
function RadioButton({value, group, checked=false}: RadioButtonProps) {
    return (
        <div>
            <input type="radio" name={group} value={value} id={`${value}-${group}-radio`} defaultChecked={checked}/>
            <label htmlFor={`${value}-${group}-radio`}>{toSentenceCase(value)}</label>
        </div>
    )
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
 * Creates a string to give to the router, to "navigate" to a page with the correct filters applied
 * @param {FormData} formData - the submitted data from the FilterBox form
 * @returns {string} the url query string to pass to the router
 */
function constructDisabilityQuery(formData: FormData): string {
    let query: string = "";
    for (let d of disabilities) {
        if (formData.get(`${d}-checkbox`)!= null) {
            if (query!="") {query = query.concat("+");}
            query = query.concat(d);
        }
    }
    return query;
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
 * Changes the classLists of the FilterBox and page background to show/hide the filters and blur/unblur the background
 * @param {string} showHide - either "show" or "hide"
 * @example
 * // replaces the "hidden-filters" class with "shown-filters" and blurs the page background
 * showHideFilters("show");
 */
export function showHideFilters(showHide: string) {
    const filterBox = document.getElementById("filter-box");
    const pageBackground = document.getElementById("games-page-background");
    if (showHide=="hide") {
        filterBox?.classList.replace(styles["shown-filters"], styles["hidden-filters"]);
        pageBackground?.classList.remove(styles["dialog-background"]);
    } else if (showHide=="show") {
        filterBox?.classList.replace(styles["hidden-filters"], styles["shown-filters"]);
        pageBackground?.classList.add(styles["dialog-background"]);
    }
}