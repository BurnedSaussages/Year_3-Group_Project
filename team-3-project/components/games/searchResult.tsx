"use client";

import React from "react";
import Image from "next/image";
import StarRating from "@/components/games/starRating";
import PlatformTags from "@/components/games/tags/platformTags";
import GameTags from "@/components/games/tags/gameTags";
import DisabilityTags from "@/components/games/tags/disabilityTags";
import {GameOverview} from "@/app/lib/definitions";
import styles from "@/styles/games.module.css";
import { useRouter } from "next/navigation";

/**
 * Props for the SearchResult component
 */
interface SearchResultProps { game: GameOverview, isAdmin: string }

/**
 * SearchResult represents a game on the search page. The entire component is a link, to make it easy to navigate via
 * keyboard.
 *
 * Displays the game's title, developer, average star rating, number of reviews, tags, and thumbnail image (tags and
 * number of reviews are hidden on mobile).
 *
 * @param {GameOverview} game - the game overview from the database
 * @param {string} isAdmin - the route to the admin page (if the user is an admin)
 * @returns {Link} link to the game details page, using the game's id
 * @example
 * <SearchResult game={exampleGame} />
 */
const SearchResult: React.FC<SearchResultProps> = ({ game, isAdmin }) => {
    const router = useRouter();
    return (
        <div
        role="button"
        tabIndex={0}
        onClick={() => router.push(`${isAdmin}/games/${game.game_id}`)}
        data-testid={`game-item-${game.game_id}`}
        className={styles["container"]}
      >      
            <div className={styles["results-container"]}>
                <div className={styles["results-thumbnail-container"]}>
                    <Image
                        className={styles["results-thumbnail"]}
                        src={`/${game.thumbnail}`}
                        loading={"eager"}
                        width={158}
                        height={158}
                        alt={`${game.title} thumbnail`}/>
                </div>
                <div className={styles["results-details"]}>
                    <div className={styles["container"]}>
                        <p className={styles["results-title"]}>{game.title}</p>
                        <PlatformTags
                            appleAvailable={game.apple_available}
                            googleAvailable={game.google_available}
                        />
                    </div>
                    <p>{game.developer}</p>
                    <GameTags
                        gameCategories={game.categories}
                        gameTags={game.tags}
                    />
                    <div>
                        <StarRating
                            rating={game.average_rating}
                            reviews={game.review_count}
                        />
                        <DisabilityTags
                            cognitive={game.cognitive_accessible}
                            hearing={game.hearing_accessible}
                            motor={game.motor_accessible}
                            speech={game.speech_accessible}
                            vision={game.vision_accessible}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
export default SearchResult;