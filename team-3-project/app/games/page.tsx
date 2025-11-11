import GameSearchResult from "@/app/games/game-search-result";

import {getGameOverviews} from '@/app/lib/data';
import {GameOverview} from "@/app/lib/definitions";

export default async function Page() {
    const results = await getGameOverviews();
    return (
        <>
            <h1>Games Page</h1>
            <ul>
                {results.map((game: GameOverview) => (
                    <li key={game.id}>
                        <GameSearchResult game={game}/>
                    </li>
                ))}
            </ul>
        </>
    );
}