'use client';

import React from 'react';
import Image from "next/image";
import Link from "next/link";
import StarRating from "@/app/games/starRating";
import {GameOverview} from "@/app/lib/definitions";

interface SearchResultProps { game: GameOverview }
const SearchResult: React.FC<SearchResultProps> = ({ game }) => {
    return (
        <Link href="/" aria-label="Game details" className="w-full">
            <div className="flex flex-row bg-neutral-800 m-4 rounded-md hover:bg-neutral-700">
                <Image
                    className="p-4"
                    src={`/./games${game.thumbnail}`}
                    loading={"eager"}
                    width={130}
                    height={130}
                    alt={`${game.title} thumbnail`}/>
                <div className="flex flex-col p-4 pl-0 items-start text-white">
                    <p className="text-lg font-bold">{game.title}</p>
                    <p>{game.developer}</p>
                    <p>Game tags</p>
                    <StarRating rating={game.average_rating} reviews={game.review_count}/>
                </div>
            </div>
        </Link>
    );
}
export default SearchResult;