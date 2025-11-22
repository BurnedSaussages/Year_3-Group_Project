"use client";

import React, {useState} from "react";
import styles from "@/styles/games.module.css";
import FilterBox from "@/components/games/filterBox";

interface SearchHeadingProps { totalResults: number; }

const SearchHeading: React.FC<SearchHeadingProps> = ({ totalResults }) => {
    const [filtersOpen, setFiltersOpen] = useState(false);
    return (
        <div className={styles["heading-container"]}>
            <h1 className={styles["search-heading"]}>{totalResults} results found</h1>
            <button onClick={() => setFiltersOpen(!filtersOpen)} className={styles["filter-button"]}>Filter</button>
            {filtersOpen && (
                <div className={styles["mobile-filters"]}>
                    <FilterBox className="mobile"/>
                </div>
            )}
        </div>
    );
}
export default SearchHeading;

// function showHideFilters() {
//     const x = document.getElementById("filter-box");
//     // x?.style.setProperty("display", "block");
//     console.log(x?.style);
// }