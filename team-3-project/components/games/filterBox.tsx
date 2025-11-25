"use client";

import {useEffect, useState} from "react";
import { useRouter } from "next/navigation";
import Form from "next/form";
import Checkbox from "@/components/games/checkbox";
import CloseIcon from "@/components/icons/closeIcon";
import styles from "@/styles/games.module.css";

const disabilities = ["cognitive", "hearing", "motor", "speech", "vision"];

interface FilterBoxProps { disabilityFilter?: string; }
export default function FilterBox({disabilityFilter}: FilterBoxProps) {
    const router = useRouter();
    // https://www.geeksforgeeks.org/reactjs/react-onresize-event/
    const [filtersType, setFiltersType] = useState("main-filters");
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
    async function applyFilters(formData: FormData) {
        const query = constructSearchQuery(formData);
        console.log(query);
        router.push(`/games?query=&disability=${query}`);
    }
    return (
        <Form id="filter-box" action={applyFilters} className={`${styles["filters-container"]} ${styles["shown-filters"]}`}>
            <div className={styles["flex-row-container"]}>
                <h2 className={styles["filters-heading"]}>Search Filters</h2>
                <button onClick={() => showHideFilters("hide")}><CloseIcon className={styles["close-filter-icon"]} color="var(--purple-main)"/></button>
            </div>
            <div className={styles["filters-content"]}>
                <p className={styles["filters-title"]}>Disability Category</p>
                <ul>
                    {disabilities.map((disability: string) => (
                        <li key={disability}>
                            <Checkbox id={`${disability}Checkbox`} text={toSentenceCase(disability)} defaultChecked={isFiltered(disability, disabilityFilter)}/>
                        </li>
                    ))}
                </ul>
            </div>
            <button onClick={() => showHideFilters("hide")} className={`${styles["primary-button"]} ${styles["apply-filter-button"]}`}>Apply Filters</button>
        </Form>
    );
}

function isFiltered(name: string, filter?: string): boolean {
    return filter!=null && filter.toLowerCase().includes(name.toLowerCase());
}

function constructSearchQuery(formData: FormData) {
    let query: string = "";
    for (let d of disabilities) {
        if (formData.get(`${d}Checkbox`)!= null) {
            if (query!="") {query = query.concat("+");}
            query = query.concat(d);
        }
    }
    return query;
}

function toSentenceCase(words: string): string {
    let x = words.slice(0, 1).toUpperCase();
    let y = words.slice(1).toLowerCase();
    return x+y;
}

export function showHideFilters(showHide?: string) {
    const filterBox = document.getElementById("filter-box");
    const pageBackground = document.getElementById("games-page-background");
    if (showHide=="hide") {
        filterBox?.classList.replace(styles["shown-filters"], styles["hidden-filters"]);
        pageBackground?.classList.remove(styles["dialog-background"]);
    } else if (showHide=="show") {
        filterBox?.classList.replace(styles["hidden-filters"], styles["shown-filters"]);
        pageBackground?.classList.add(styles["dialog-background"]);
    } else if (filterBox?.classList.contains(styles["hidden-filters"])) {
        filterBox?.classList.replace(styles["hidden-filters"], styles["shown-filters"]);
        pageBackground?.classList.add(styles["dialog-background"]);
    }
}