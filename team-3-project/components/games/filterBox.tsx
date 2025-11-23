"use client";

import { useRouter } from "next/navigation";
import Form from "next/form";
import Checkbox from "@/components/games/checkbox";
import styles from "@/styles/games.module.css";
import {useEffect, useState} from "react";
import CloseIcon from "@/components/icons/closeIcon";
import {showHideFilters} from "@/components/games/searchHeading";

const disabilities = ["cognitive", "hearing", "motor", "speech", "vision"];

interface FilterBoxProps { className?: string; disabilityFilter?: string; }
export default function FilterBox({className="desktop",disabilityFilter}: FilterBoxProps) {
    const router = useRouter();
    // https://www.geeksforgeeks.org/reactjs/react-onresize-event/
    const [filtersVisible, setFiltersVisible] = useState("block");
    useEffect(() => {
        // https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia
        const mediaQueryList = window.matchMedia("(width >= 768px)");
        function handleResize(mql: any) {
            if (mql.matches) {
                setFiltersVisible("block");
            } else {
                setFiltersVisible("none");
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
    const style: string = className==="mobile" ? "mobile_filters" : "filters-container";
    return (
        <Form id="filter-box" action={applyFilters} className={`${styles[style]}`} style={{ display: filtersVisible }}>
            <div className={styles["flex-row-container"]}>
                <h2 className={styles["filters-heading"]}>Search Filters</h2>
                <button onClick={() => showHideFilters("none")}><CloseIcon className={styles["close-filter-icon"]} color="var(--blue-main)"/></button>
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
            <button onClick={() => showHideFilters("none")} className={styles["apply-filter-button"]}>Apply Filters</button>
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