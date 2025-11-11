'use client';

import Image from "next/image";

import { GameOverview } from "@/app/lib/definitions";
import StarRating from "@/app/games/star-rating";

export default function GameSearchResult({ game }) {
    // const imageLocation = '/games'
    console.log(`/games${game.thumbnail}`)
    return (
        <>
            <div className="flex flex-row bg-neutral-800 m-4">
                <Image
                    src={`/./games${game.thumbnail}`}
                    loading={"eager"}
                    width={120}
                    height={120}
                    alt='Image thumbnail'/>
                <div className="flex flex-col p-2">
                    <p className="text-lg font-bold">{game.title}</p>
                    <p>{game.developer}</p>
                    <StarRating rating={game.average_rating} reviews={game.review_count}/>
                </div>
            </div>
        </>
    );
}