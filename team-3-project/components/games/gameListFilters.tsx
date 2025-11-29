// https://medium.com/@roman_j/mastering-state-in-next-js-app-router-with-url-query-parameters-a-practical-guide-03939921d09c

"use client";

import React, {useState, useEffect, useId} from "react";
import Select from "react-select";
import { useDebounce } from "use-debounce";
import {toSentenceCase} from "@/components/games/filterBox";
import {useRouter} from "next/navigation";
import styles from "@/styles/games.module.css";
import SpeechRecognition, {useSpeechRecognition} from "react-speech-recognition";

export type GameFilter = { disability: string; genre: string; }

const genres = [
    "action", "adventure", "arcade", "board", "card", "casino", "casual", "educational", "music", "puzzle", "racing",
    "role playing", "simulation", "sports", "strategy", "trivia", "word"
];
interface Option { value: string; label: string; }
let options: Array<Option> = [{value: "", label: "Any Genre"}];
genres.map((genre: string) => options.push({value: genre, label: toSentenceCase(genre)}));

interface GameListFiltersProps { disabilityFilter: string; genreFilter: string; }
const GameListFilters: React.FC<GameListFiltersProps> = ({disabilityFilter, genreFilter })  => {
    const router = useRouter();
    const genreSelectId = useId();

    const [genreOpen, setGenreOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const [cognitiveChecked, setCognitiveChecked] = useState(isFiltered("cognitive", disabilityFilter));
    const [hearingChecked, setHearingChecked] = useState(isFiltered("hearing", disabilityFilter));
    const [motorChecked, setMotorChecked] = useState(isFiltered("motor", disabilityFilter));
    const [speechChecked, setSpeechChecked] = useState(isFiltered("speech", disabilityFilter));
    const [visionChecked, setVisionChecked] = useState(isFiltered("vision", disabilityFilter));
    const [genre, setGenre] = useState(genreFilter);
    const [selectedOption, setSelectedOption] = useState<Option>({value: genreFilter, label: genreFilter!="" ? toSentenceCase(genreFilter) : "Any Genre"})

    const [debouncedCognitive] = useDebounce(cognitiveChecked, 1000);
    const [debouncedHearing] = useDebounce(hearingChecked, 1000);
    const [debouncedMotor] = useDebounce(motorChecked, 1000);
    const [debouncedSpeech] = useDebounce(speechChecked, 1000);
    const [debouncedVision] = useDebounce(visionChecked, 1000);
    const [debouncedGenre] = useDebounce(genre, 1000);

    const commands = [
        {
            command: ["Open genre(s) (category)", "Click genre(s) (category)", "Show genre(s) (category)"],
            callback: () => setIsMenuOpen(true)
        },
        {
            command: ["Click * (genre) (category)", "Select * (genre) (category)"],
            callback: (g: string) => selectGenreOption(g)
        }
    ];
    /** only starts listening if the browser supports speech recognition */
    const { browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });
    useEffect(() => {
        if (browserSupportsSpeechRecognition) {
            SpeechRecognition.startListening({ continuous: true });
        }
    }, [browserSupportsSpeechRecognition]);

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

        if (disabilityFilter != newDisabilityString || genreFilter != selectedOption.value) {
            if (newDisabilityString!="") {
                if (!query.includes("?")) { query = query.concat("?"); }
                else { query = query.concat("&"); }
                query = query.concat(`disability=${newDisabilities.join("+")}`);
            }
            if (selectedOption.value!="") {
                if (!query.includes("?")) { query = query.concat("?"); }
                else { query = query.concat("&"); }
                query = query.concat(`genre=${selectedOption.value}`);
            }
            paramsChanged = true;
        }

        if (paramsChanged) {
            router.replace(`/games${query}`);
        }
    }, [disabilityFilter, debouncedCognitive, debouncedHearing, debouncedMotor, debouncedSpeech, debouncedVision, genreFilter, selectedOption, router]);

    const onMenuOpen = () => setIsMenuOpen(true);
    const onMenuClose = () => setIsMenuOpen(false);

    function selectGenreOption(g: string) {
        console.log(g);
        if (g.toLowerCase()=="any genre") {
            setSelectedOption({value: "", label: "Any Genre"});
        } else if (genres.includes(g.toLowerCase())) {
            setSelectedOption({value: g, label: toSentenceCase(g)});
        }
        setIsMenuOpen(false);
    }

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
            <label htmlFor={genreSelectId} className={styles["filters-title"]}>Genre Category</label>
            {/* instanceId from this: (because it kept giving a Hydration Error) */}
            {/* https://stackoverflow.com/questions/61290173/react-select-how-do-i-resolve-warning-prop-id-did-not-match */}
            <Select
                inputId={genreSelectId}
                instanceId={`${genreSelectId}-instance`}
                value={selectedOption}
                onChange={(option: Option | null) => setSelectedOption(option)}
                menuIsOpen={isMenuOpen}
                onMenuOpen={onMenuOpen}
                onMenuClose={onMenuClose}
                options={options}
                aria-label="Game genre selector"
                unstyled={true}
                isSearchable={false}
                classNames={{
                    control: () => styles["filters-select"],
                    option: (state) => state.isFocused ? styles["filters-option-focus"] : styles["filters-option"],
                }}
            />
            {/*<div>*/}
            {/*    <button id="genre-select" className={styles["filters-select"]} onClick={(e) => {e.stopPropagation(); setGenreOpen((prev) => !prev);}}>*/}
            {/*        <p className={styles["dropdown-text"]}>{genre!="" ? toSentenceCase(genre) : "Any Genre"}</p>*/}
            {/*        {!genreOpen && <ChevronDown size={18} className={styles["dropdown-icon"]}/> }*/}
            {/*        {genreOpen && <ChevronUp size={18} className={styles["dropdown-icon"]}/> }*/}
            {/*    </button>*/}
            {/*    {genreOpen &&*/}
            {/*        <div id="genre-options" className={styles["dropdown-options"]}>*/}
            {/*            /!*<div className={`${styles["filters-option"]} ${genre=="" ? styles["filters-option-selected"] : ""}`}>*!/*/}
            {/*            /!*    <input type="radio" name="genre" value="" id={`any-genre-radio`} checked={genre==""} onChange={() => setGenre("")}/>*!/*/}
            {/*            /!*    <label htmlFor={`any-genre-radio`}>Any Genre</label>*!/*/}
            {/*            /!*</div>*!/*/}
            {/*            <RadioButton value="" text="Any Genre" group="genre" checked={genre==""} onChange={setGenre} onKeyDown={handleKeys} />*/}
            {/*            {genres.map((g: string) => (*/}
            {/*                <RadioButton key={g} value={g} group="genre" checked={genre==g} onChange={setGenre} onKeyDown={handleKeys} />*/}
            {/*            ))}*/}
            {/*        </div>*/}
            {/*    }*/}
            {/*</div>*/}
            {/*<select id="genre-select" className={styles["filters-select"]} value={genre} onChange={(e) => setGenre(e.target.value)}>*/}
            {/*    <option value="" className={styles["filters-option"]}>Any Genre</option>*/}
            {/*    {genres.map((g: string) => (*/}
            {/*        <option key={g} value={g} className={styles["filters-option"]}>{toSentenceCase(g)}</option>*/}
            {/*    ))}*/}
            {/*</select>*/}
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

interface RadioButtonProps { value: string; group: string; checked: boolean; onChange: any; onKeyDown: any; text?: string}
function RadioButton({value, group, checked, onChange, onKeyDown, text=value}: RadioButtonProps) {
    return (
        <div className={`${styles["filters-option"]} ${checked ? styles["filters-option-selected"] : ""}`} onClick={() => onChange(value)} onKeyDown={(e) => onKeyDown(e)}>
            <input type="radio" name={group} value={value} id={`${value}-${group}-radio`} checked={checked} onChange={() => onChange(value)} onKeyDown={(e) => onKeyDown(e)} />
            <label htmlFor={`${value}-${group}-radio`}>{toSentenceCase(text)}</label>
        </div>
    )
}