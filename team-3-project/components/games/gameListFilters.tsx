// https://medium.com/@roman_j/mastering-state-in-next-js-app-router-with-url-query-parameters-a-practical-guide-03939921d09c

"use client";

import React, { useState, useEffect } from "react";
import { useDebounce } from "use-debounce";
import {toSentenceCase} from "@/components/games/filterBox";
import {useRouter, useSearchParams} from "next/navigation";
import styles from "@/styles/games.module.css";

export type GameFilter = { disability: string; genre: string; }
const genres = [
    "action", "adventure", "arcade", "board", "card", "casino", "casual", "educational", "music", "puzzle", "racing",
    "role playing", "simulation", "sports", "strategy", "trivia", "word"
];

interface GameListFiltersProps { disabilityFilter: string; genreFilter: string; }
const GameListFilters: React.FC<GameListFiltersProps> = ({disabilityFilter, genreFilter })  => {
    const router = useRouter();

    const [cognitiveChecked, setCognitiveChecked] = useState(isFiltered("cognitive", disabilityFilter));
    const [hearingChecked, setHearingChecked] = useState(isFiltered("hearing", disabilityFilter));
    const [motorChecked, setMotorChecked] = useState(isFiltered("motor", disabilityFilter));
    const [speechChecked, setSpeechChecked] = useState(isFiltered("speech", disabilityFilter));
    const [visionChecked, setVisionChecked] = useState(isFiltered("vision", disabilityFilter));
    const [genre, setGenre] = useState(genreFilter);

    const [debouncedCognitive] = useDebounce(cognitiveChecked, 1000);
    const [debouncedHearing] = useDebounce(hearingChecked, 1000);
    const [debouncedMotor] = useDebounce(motorChecked, 1000);
    const [debouncedSpeech] = useDebounce(speechChecked, 1000);
    const [debouncedVision] = useDebounce(visionChecked, 1000);
    const [debouncedGenre] = useDebounce(genre, 1000);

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

        if (disabilityFilter != newDisabilityString || genreFilter != debouncedGenre) {
            if (newDisabilityString!="") {
                if (!query.includes("?")) { query = query.concat("?"); }
                else { query = query.concat("&"); }
                query = query.concat(`disability=${newDisabilities.join("+")}`);
            }
            if (debouncedGenre!="") {
                if (!query.includes("?")) { query = query.concat("?"); }
                else { query = query.concat("&"); }
                query = query.concat(`genre=${debouncedGenre}`);
            }
            paramsChanged = true;
        }

        if (paramsChanged) {
            router.replace(`/games${query}`);
        }
    }, [disabilityFilter, debouncedCognitive, debouncedHearing, debouncedMotor, debouncedSpeech, debouncedVision, genreFilter, debouncedGenre, router]);

    return (
        <div>
            <fieldset>
                <legend className={styles["filters-title"]}>Disability Category</legend>
                <Checkbox value="cognitive" checked={cognitiveChecked} setChecked={setCognitiveChecked}/>
                <Checkbox value="hearing" checked={hearingChecked} setChecked={setHearingChecked}/>
                <Checkbox value="motor" checked={motorChecked} setChecked={setMotorChecked}/>
                <Checkbox value="speech" checked={speechChecked} setChecked={setSpeechChecked}/>
                <Checkbox value="vision" checked={visionChecked} setChecked={setVisionChecked}/>
            </fieldset>
            <label htmlFor="genre-select" className={styles["filters-title"]}>Genre Category</label>
            <select id="genre-select" className={styles["filters-select"]} value={genre} onChange={(e) => setGenre(e.target.value)}>
                <option value="" className={styles["filters-option"]}>Any Genre</option>
                {genres.map((g: string) => (
                    <option key={g} value={g} className={styles["filters-option"]}>{toSentenceCase(g)}</option>
                ))}
            </select>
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
        <div>
            <input type="checkbox" id={`${value}-checkbox`} name={`${value}-checkbox`} checked={checked} onChange={(e) => setChecked(e.target.checked)}/>
            <label htmlFor={`${value}-checkbox`}>{toSentenceCase(value)}</label>
        </div>
    );
}