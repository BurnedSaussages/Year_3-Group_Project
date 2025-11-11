import GameSearchResult from "@/app/games/game-search-result";

import { asyncFunction } from '@/app/lib/data';

export default async function Page() {
    const games = [
        ['/games/placeholder.jpg', 'Game 1', "Developer", 5],
        ['/games/placeholder.jpg', 'Game 2', "Developer", 4],
        ['/games/placeholder.jpg', 'Game 3', "Developer", 5],
        ['/games/placeholder.jpg', 'Game 4', "Developer", 3]
    ];
    const value = await asyncFunction();
    return (
        <>
            <h1>Games Page</h1>
            <ul>
                {games.map((game) => (
                    <li key={game[1]}>
                        <GameSearchResult thumbnail={game[0]} title={game[1]} developer={game[2]} rating={game[3]}/>
                    </li>
                ))}
            </ul>
        </>
    );
}