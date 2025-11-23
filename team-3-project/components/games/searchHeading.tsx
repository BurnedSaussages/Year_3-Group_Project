"use client";

import React from "react";
import styles from "@/styles/games.module.css";

interface SearchHeadingProps { totalResults: number; }

const SearchHeading: React.FC<SearchHeadingProps> = ({ totalResults }) => {
    return (
        <div className={styles["heading-container"]}>
            <h1 className={styles["search-heading"]}>{totalResults} results found</h1>
            <button onClick={() => showHideFilters()} className={styles["filter-button"]}>Filter</button>
        </div>
    );
}
export default SearchHeading;

export function showHideFilters(newDisplay?: string) {
    const x = document.getElementById("filter-box");
    const display = x?.style.display;
    x?.style.setProperty("display",
        newDisplay!=undefined ? newDisplay : display=="block" ? "none" : "block"
    );
    console.log(x?.style);
}