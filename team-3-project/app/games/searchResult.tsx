'use client';

import React from 'react';
import Image from "next/image";
import Link from "next/link";
import StarRating from "@/app/games/starRating";
import {GameOverview} from "@/app/lib/definitions";
import GameTags from "@/app/games/gameTags";
import styles from "@/styles/games.module.css";
import Tag from "@/app/games/Tag";

interface SearchResultProps { game: GameOverview }
const SearchResult: React.FC<SearchResultProps> = ({ game }) => {
    return (
        <Link href="/" aria-label="Game details" className="w-full">
            <div className={styles["results-container"]}>
                <Image
                    className={styles["results-thumbnail"]}
                    src={`/./games${game.thumbnail}`}
                    loading={"eager"}
                    width={148}
                    height={148}
                    alt={`${game.title} thumbnail`}/>
                <div className={styles["results-details"]}>
                    <div className="flex flex row w-full">
                        <p className={styles["results-title"]}>{game.title}</p>
                        {/* https://limitlessneurolab.com/conditional-css-react-rendering-nextjs/#h-common-methods-for-conditional-rendering-in-react */}
                        <ul className="pt-2 pb-2 m-0 justify-self-end self-end">
                            {game.apple_available ? <li key="iOS" className='p-0 m-0 inline'><Tag name="iOS" colour="blue" icon=""/></li> : null}
                            {game.google_available ? <li key="Android" className='p-0 m-0 inline'><Tag name="Android" colour="green" icon=""/></li> : null}
                        </ul>
                    </div>
                    <p>{game.developer}</p>
                    <GameTags game={game}/>
                    <StarRating rating={game.average_rating} reviews={game.review_count}/>
                </div>
            </div>
        </Link>
    );
}
export default SearchResult;