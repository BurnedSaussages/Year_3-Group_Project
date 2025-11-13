'use client';

import React from 'react';
import Image from "next/image";
import Link from "next/link";
import StarRating from "@/components/games/starRating";
import GameTags from "@/components/games/gameTags";
import Tag from "@/components/games/tag";
import styles from "@/styles/games.module.css";
import {GameOverview} from "@/app/lib/definitions";
import DisabilityTags from "@/components/games/disabilityTags";

interface SearchResultProps { game: GameOverview }
const SearchResult: React.FC<SearchResultProps> = ({ game }) => {
    return (
        <Link href="/" aria-label={`${game.title} details`} className={styles["container"]}>
            <div className={styles["results-container"]}>
                <Image
                    className={styles["results-thumbnail"]}
                    src={`/${game.thumbnail}`}
                    loading={"eager"}
                    width={158}
                    height={158}
                    alt={`${game.title} thumbnail`}/>
                <div className={styles["results-details"]}>
                    <div className={styles["container"]}>
                        <p className={styles["results-title"]}>{game.title}</p>
                        {/* https://limitlessneurolab.com/conditional-css-react-rendering-nextjs/#h-common-methods-for-conditional-rendering-in-react */}
                        <ul className={styles["tag-list"]}>
                            {game.google_available ? <li key="Android" className={styles["tag-list-item"]}>
                                <Tag name="Android" tagType="android-tag" icon=""/>
                            </li> : null}
                            {game.apple_available ? <li key="iOS" className={styles["tag-list-item"]}>
                                <Tag name="iOS" tagType="ios-tag" icon=""/>
                            </li> : null}
                        </ul>
                    </div>
                    <p>{game.developer}</p>
                    <GameTags game={game}/>
                    <div>
                        <StarRating rating={game.average_rating} reviews={game.review_count}/>
                        <DisabilityTags game={game}/>
                    </div>
                </div>
            </div>
        </Link>
    );
}
export default SearchResult;