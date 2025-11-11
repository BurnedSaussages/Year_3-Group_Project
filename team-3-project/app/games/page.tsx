import SearchResult from "@/app/games/searchResult";

import {getGameOverviews} from '@/app/lib/data';
import {GameOverview} from "@/app/lib/definitions";

export default async function Page() {
    const results = await getGameOverviews();
    return (
        <>
            <h1 className="text-2xl font-bold pl-6 pt-4">{results.length} results found</h1>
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