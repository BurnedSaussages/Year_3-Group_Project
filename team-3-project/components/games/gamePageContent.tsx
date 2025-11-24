"use client";

import React, {useEffect} from "react";
import SpeechRecognition, {useSpeechRecognition} from "react-speech-recognition";
import Fuse from "fuse.js";
import {useRouter} from "next/navigation";
import FilterBox from "@/components/games/filterBox";
import SearchHeading from "@/components/games/searchHeading";
import ResultsList from "@/components/games/resultsList";
import {GameOverview} from "@/app/lib/definitions";
import styles from "@/styles/games.module.css";

type GameTitleID = { title: string; id: number; }
type FilterCheckboxID = { name: string; checkboxID: string; }
const disabilities = ["cognitive", "hearing", "motor", "speech", "vision"];

interface GamePageContentProps { results: GameOverview[], disabilityFilter?: string }

const GamePageContent: React.FC<GamePageContentProps> = ({results, disabilityFilter}) => {
    const router = useRouter();
    // inspired to use Fuse after reading this:
    // https://blogs.perficient.com/2025/03/17/implementing-a-fuzzy-search-in-react-js-using-fuse-js/
    // using Fuse to find the game title that most closely matches what the user said
    const gameFuse = getGameFuse(results);
    const filterFuse = getFilterFuse(disabilities);
    // setting the voice commands to navigate to the game details page and apply various filters
    const commands = [
        {command: "Click *", callback: (gameTitle: string) => goToGameDetails(gameTitle)},
        {command: "Go to *", callback: (gameTitle: string) => goToGameDetails(gameTitle)},
        {
            command: ["Filter (by) *", "(un)Select * (filter)", "Add * filter", "Add filter *"],
            callback: (filterName: string) => applyFilter(filterName)
        },
        {command: "Clear (all) filters", callback: () => router.push("/games?query=&disability=")}
    ];
    // only starts listening if the browser supports speech recognition
    const { browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });
    useEffect(() => {
        if (browserSupportsSpeechRecognition) {
            SpeechRecognition.startListening({ continuous: true });
        }
    }, [browserSupportsSpeechRecognition]);

    /**
     * Local function to find the game title closest to what the user said, and navigates to the correct details page
     * @param {string} title - name of the game said by the user
     * @example
     * // takes the user to /games/5
     * goToGameDetails("word wizard");
     */
    function goToGameDetails(title: string) {
        const possibleMatches = gameFuse.search(title);
        console.log(title)
        if (possibleMatches.length > 0) {
            const gameId: number = possibleMatches[0].item.id;
            router.push(`/games/${gameId}`);
        }
    }

    function applyFilter(filterName: string) {
        const possibleMatches = filterFuse.search(filterName);
        console.log(filterName);
        if (possibleMatches.length > 0) {
            const checkboxID: string = possibleMatches[0].item.checkboxID;
            document.getElementById(checkboxID)?.click();
        }
    }

    return (
        <div className={styles["games-page"]}>
            <FilterBox disabilityFilter={disabilityFilter}/>
            <div id="games-page-background" className={styles["flex-container"]}>
                <SearchHeading totalResults={results.length}/>
                <ResultsList results={results} />
            </div>
        </div>
    );
}
export default GamePageContent;

/**
 * Creates a Fuse instance to find games by title, using the results to create a list of titles and ids, with the
 * custom GameTitleID type defined at the top of the page.
 *
 * The Fuse threshold has to be low otherwise it will stop navigation from working (e.g. "Favourites" becomes
 * "Speed Racer" somehow if the threshold is 0.6 or higher)
 * @param {GameOverview[]} results - the entire list of GameOverviews
 * @returns {Fuse<GameTitleID>} the Fuse instance that goToGameDetails() will use to find the right game id
 */
function getGameFuse(results: GameOverview[]): Fuse<GameTitleID> {
    let titles: GameTitleID[] = [];
    results.map((game: GameOverview) => titles.push({title: game.title.toLowerCase(), id: game.game_id}));
    return new Fuse<GameTitleID>(titles, {keys: ["title"], threshold: 0.4});
}

function getFilterFuse(disabilities: string[]): Fuse<FilterCheckboxID> {
    let filters: FilterCheckboxID[] = [];
    disabilities.map((disability: string) => filters.push({name: disability, checkboxID: `${disability}Checkbox`}));
    return new Fuse<FilterCheckboxID>(filters, {keys: ["name"], threshold: 0.4});
}