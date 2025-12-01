"use client";

import React from "react";
import SearchResult from "@/components/games/searchResult";
import {GameOverview} from "@/app/lib/definitions";
import styles from "@/styles/games.module.css";

/**
 * Props for the ResultsList component
 */
interface ResultsListProps { results: GameOverview[], isAdmin: string }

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
const ResultsList: React.FC<ResultsListProps> = ({results, isAdmin}) => {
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