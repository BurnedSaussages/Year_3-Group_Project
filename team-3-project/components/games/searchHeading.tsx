"use client";

import React from "react";
import FilterIcon from "@/components/icons/filterIcon";
import {showHideFilters} from "@/components/games/filterBox";
import styles from "@/styles/games.module.css";

/**
 * Props for the SearchHeading component
 */
interface SearchHeadingProps { totalResults: number; }

/**
 * Component to display the number of search results found (and the filter button on mobile)
 * @param totalResults - the number of games in the results list
 * @returns div containing the main heading and the mobile filter button (hidden by default)
 */
const SearchHeading: React.FC<SearchHeadingProps> = ({ totalResults }) => {
    return (
        <div className={styles["heading-container"]}>
            <h1 className={styles["search-heading"]}>{totalResults} results found</h1>
            <button onClick={() => showHideFilters("show")} className={`${styles["primary-button"]} ${styles["show-filter-button"]}`}>
                <FilterIcon color="var(--text-primary)" className={styles["filter-icon"]}/>
                <p>Filter</p>
            </button>
        </div>
    );
}
export default SearchHeading;