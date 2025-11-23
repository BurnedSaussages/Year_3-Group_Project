"use client";

import React from "react";
import styles from "@/styles/games.module.css";

interface SearchHeadingProps { totalResults: number; }

const SearchHeading: React.FC<SearchHeadingProps> = ({ totalResults }) => {
    return (
        <div className={styles["heading-container"]}>
            <h1 className={styles["search-heading"]}>{totalResults} results found</h1>
            <button onClick={showHideFilters} className={styles["filter-button"]}>Filter</button>
        </div>
    );
}
export default SearchHeading;

function showHideFilters() {
    const x = document.getElementById("filter-box");
    const display = x?.style.display;
    x?.style.setProperty("display", display=="block" ? "none" : "block");
    console.log(x?.style);
}