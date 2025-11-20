"use client";

import React, {useEffect} from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import {useRouter} from "next/navigation";
import Fuse from "fuse.js";
import SearchResult from "@/components/games/searchResult";
import {GameOverview} from "@/app/lib/definitions";
import styles from "@/styles/games.module.css";

type GameTitleID = { title: string; id: number; }

/**
 * Props for the ResultsList component
 */
interface ResultsListProps { results: GameOverview[] }

/**
 * The list of SearchResults shown to the user on the Games page. Users can use voice commands ("Click" or "Go to") to
 * click on the game they want to see, or use the keyboard to navigate through the list.
 *
 * I decided to use Fuse, an external library to match the game titles to what the user said, as I initially had a lot
 * of difficulty enunciating clearly enough to be understood. New users may also have this problem, so Fuse helps by
 * finding the closest match in the list of game titles, saving lots of frustration.
 * @param {GameOverview[]} results - the list of games from the database
 * @returns a list element containing all of the SearchResult components
 */
const ResultsList: React.FC<ResultsListProps> = ({results}) => {
    const router = useRouter();
    // inspired to use Fuse after reading this:
    // https://blogs.perficient.com/2025/03/17/implementing-a-fuzzy-search-in-react-js-using-fuse-js/
    // using Fuse to find the game title that most closely matches what the user said
    const fuse = getFuse(results);
    let titles: GameTitleID[] = [];
    results.map((game: GameOverview) => titles.push({title: game.title.toLowerCase(), id: game.game_id}));
    // the only commands needed for this component are clicking the SearchResult to go to the details page
    const commands = [
        {command: "Click *", callback: (gameTitle: string) => goToGameDetails(gameTitle)},
        {command: "Go to *", callback: (gameTitle: string) => goToGameDetails(gameTitle)}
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
        const possibleMatches = fuse.search(title);
        if (possibleMatches.length > 0) {
            const gameId: number = possibleMatches[0].item.id;
            router.push(`/games/${gameId}`);
        }
    }
    return (
        <ul className={styles["results-list"]}>
            {results.map((game: GameOverview) => (
                <li key={game.game_id}>
                    <SearchResult game={game}/>
                </li>
            ))}
        </ul>
    );
}
export default ResultsList;

/**
 * Creates a Fuse instance to find games by title, using the results to create a list of titles and ids, with the
 * custom GameTitleID type defined at the top of the page.
 *
 * The Fuse threshold has to be low otherwise it will stop navigation from working (e.g. "Favourites" becomes
 * "Speed Racer" somehow if the threshold is 0.6 or higher)
 * @param {GameOverview[]} results - the entire list of GameOverviews
 * @returns {Fuse<GameTitleID>} the Fuse instance that goToGameDetails() will use to find the right game id
 */
function getFuse(results: GameOverview[]): Fuse<GameTitleID> {
    let titles: GameTitleID[] = [];
    results.map((game: GameOverview) => titles.push({title: game.title.toLowerCase(), id: game.game_id}))
    return new Fuse<GameTitleID>(titles, {keys: ["title"], threshold: 0.4});
}