import SearchResult from "@/components/games/searchResult";
import {getGameOverviews} from "@/app/lib/data";
import {GameOverview} from "@/app/lib/definitions";
import styles from "@/styles/games.module.css";

/**
 * Games Page currently only displays the list of all games, but will eventually allow users to filter and search as well
 * @returns number of games found and the list of games
 * */
export default async function Page() {
    // gets search results from the database
    // currently just gets all the games, as there isn't any search/filter functionality yet
    const results = await getGameOverviews();
    return (
        <>
            <h1 className={styles["search-heading"]}>{results.length} results found</h1>
            <ul>
                {results.map((game: GameOverview) => (
                    <li key={game.game_id}>
                        <SearchResult game={game}/>
                    </li>
                ))}
            </ul>
        </>
    );
}