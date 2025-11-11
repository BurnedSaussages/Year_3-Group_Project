'use client';

import Image from "next/image";

import { GameOverview } from "@/app/lib/definitions";

export default function GameSearchResult({ game }) {
    // const imageLocation = '/games'
    console.log(`/games${game.thumbnail}`)
    return (
        <>
            <div className="flex flex-row p-6">
                <Image
                    src={`/./games${game.thumbnail}`}
                    loading={"eager"}
                    width={100}
                    height={100}
                    alt='Image thumbnail'/>
                <div className="flex flex-col p6">
                    <p>{game.title}</p>
                    <p>{game.developer}</p>
                    <p>Rating: {game.average_rating}</p>
                </div>
            </div>
        </>
    );
}