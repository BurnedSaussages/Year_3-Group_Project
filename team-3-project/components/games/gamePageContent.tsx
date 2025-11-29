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
import GameListFilters from "@/components/games/gameListFilters";

/**
 * Props for the GamePageContent component
 */
interface GamePageContentProps { results: GameOverview[], disabilityFilter: string; genreFilter: string }

/**
 * Container component to hold all the client-side logic in one place, including the voice commands. Returns the
 * following components: FilterBox, SearchHeading, and ResultsList.
 * @param {GameOverview[]} results - list of games from the database to pass to ResultsList
 * @param {string} disabilityFilter - which (if any) disabilities are filtered, to pass to FilterBox
 */
const GamePageContent: React.FC<GamePageContentProps> = ({results, disabilityFilter, genreFilter}) => {
    const router = useRouter();
    /** setting the voice commands to navigate to the game details page and apply various filters */
    let commands: {command: string; callback: any}[] = [];
    // const commands = [
    //     {command: "Click *", callback: (gameTitle: string) => goToGameDetails(gameTitle)},
    //     {command: "Go to *", callback: (gameTitle: string) => goToGameDetails(gameTitle)},
    //     {
    //         command: ["Filter (by) *", "(un)Select * (filter)", "Add * filter", "Add filter *"],
    //         callback: (filterName: string) => applyFilter(filterName)
    //     },
    //     {command: "Clear (all) filters", callback: () => router.push("/games?query=&disability=")}
    // ];
    function updateCommands(newCommands: {command: string; callback: any}[]) {
        newCommands.map((command) => commands.push(command));
    }
    /** only starts listening if the browser supports speech recognition */
    const { browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });
    useEffect(() => {
        if (browserSupportsSpeechRecognition) {
            SpeechRecognition.startListening({ continuous: true });
        }
    }, [browserSupportsSpeechRecognition]);

    function openGenreSelect() {
        console.log("clicked");
        // document.getElementById("genre-select")?.click();
    }

    return (
        <div className={styles["games-page"]}>
            <aside aria-label="Search Filters" className={styles["filters-container"]}>
                <h2 className={styles["filters-heading"]}>Search Filters</h2>
                <GameListFilters disabilityFilter={disabilityFilter} genreFilter={genreFilter} addVoiceCommands={updateCommands}/>
            </aside>
            <div id="games-page-background" className={styles["flex-container"]}>
                <SearchHeading totalResults={results.length}/>
                <ResultsList results={results} addVoiceCommands={updateCommands} />
            </div>
        </div>
    );
}
export default GamePageContent;