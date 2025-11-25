"use client";

import React from "react";
import FilterIcon from "@/components/icons/filterIcon";
import {showHideFilters} from "@/components/games/filterBox";
import styles from "@/styles/games.module.css";

interface SearchHeadingProps { totalResults: number; }

const SearchHeading: React.FC<SearchHeadingProps> = ({ totalResults }) => {
    return (
        <div className={styles["heading-container"]}>
            <h1 className={styles["search-heading"]}>{totalResults} results found</h1>
            <button onClick={() => showHideFilters()} className={`${styles["primary-button"]} ${styles["show-filter-button"]}`}>
                <FilterIcon color="var(--text-primary)" className={styles["filter-icon"]}/>
                <p>Filter</p>
            </button>
        </div>
    );
}
export default SearchHeading;