import SearchResult from "@/components/games/searchResult";

import {getGameOverviews} from '@/app/lib/data';
import {GameOverview} from "@/app/lib/definitions";
import styles from "@/styles/games.module.css";

export default async function Page() {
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