import GameSearchResult from "@/app/games/game-search-result";

export default function Page() {
    const games = [
        ['/placeholder.jpg', 'Game 1', "Developer", 5],
        ['/placeholder.jpg', 'Game 2', "Developer", 4],
        ['/placeholder.jpg', 'Game 3', "Developer", 5],
        ['/placeholder.jpg', 'Game 4', "Developer", 3]
    ];
    return (
        <>
            <h1>Games Page</h1>
            <ul>
                {games.map((game) => (
                    <li>
                        <GameSearchResult thumbnail={game[0]} title={game[1]} developer={game[2]} rating={game[3]}/>
                    </li>
                ))}
            </ul>
        </>
    );
}