"use client";

import React from "react";
import Fuse from "fuse.js";
import {useRouter} from "next/navigation";
import SearchResult from "@/components/games/searchResult";
import {GameOverview} from "@/app/lib/definitions";
import styles from "@/styles/games.module.css";

/**
 * Utility type to get the game's id from a Fuse.js search
 */
type GameTitleID = { title: string; id: number; }

/**
 * Props for the ResultsList component
 */
interface ResultsListProps { results: GameOverview[], addVoiceCommands: any, isAdmin: string }

/**
 * The list of SearchResults shown to the user on the Games page. Users can use voice commands ("Click" or "Go to") to
 * click on the game they want to see, or use the keyboard to navigate through the list.
 *
 * I decided to use Fuse, an external library to match the game titles to what the user said, as I initially had a lot
 * of difficulty enunciating clearly enough to be understood. New users may also have this problem, so Fuse helps by
 * finding the closest match in the list of game titles, saving lots of frustration.
 * @param {GameOverview[]} results - the list of games from the database
 * @param {any} addVoiceCommands - adds component-specific voice commands to the parent components list
 * @param {string} isAdmin - string to append to the start of a route (either "" or "/admin", depending on the user's role)
 * @returns a list element containing all the SearchResult components
 */
const ResultsList: React.FC<ResultsListProps> = ({results, addVoiceCommands, isAdmin}) => {
    const router = useRouter();
    // inspired to use Fuse after reading this:
    // https://blogs.perficient.com/2025/03/17/implementing-a-fuzzy-search-in-react-js-using-fuse-js/
    // using Fuse to find the game title that most closely matches what the user said
    const gameFuse = getGameFuse(results);

    // voice commands to navigate to the details page for a specific game
    const commands = [
        {
            command: ["Click *", "Go to *"],
            callback: (gameTitle: string) => goToGameDetails(gameTitle)
        }
    ];
    // adds the commands to the list provided by the parent component (GamePageContent)
    addVoiceCommands(commands);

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
            router.push(`${isAdmin}/games/${gameId}`);
        }
    }

    return (
        <ul className={styles["results-list"]}>
            {results.map((game: GameOverview) => (
                <li key={game.game_id}>
                    <SearchResult game={game} isAdmin={isAdmin}/>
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
function getGameFuse(results: GameOverview[]): Fuse<GameTitleID> {
    let titles: GameTitleID[] = [];
    results.map((game: GameOverview) => titles.push({title: game.title.toLowerCase(), id: game.game_id}));
    return new Fuse<GameTitleID>(titles, {keys: ["title"], threshold: 0.4});
}