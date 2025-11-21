"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { HeartIcon } from "lucide-react";
import PlatformTags from "@/components/games/platformTags";
import GameTags from "@/components/games/gameTags";
import DisabilityTags from "@/components/games/disabilityTags";
import StarRating from "@/components/games/starRating";
import styles from "@/styles/games.module.css";
import { GameOverview } from "@/app/lib/definitions";

interface Props {
  games: GameOverview[];
  selectedCategories: string[];
  selectedAccessibility: string[];
  selectedTags?: string[];
  searchQuery: string;
  sortOption: string;
  platformOption: string;
  userId: number;
  deleted: number;
  setDeleted: (v: number) => void;
}


const getAccessTypes = (game: GameOverview) => {
  const types: string[] = [];
  if (game.vision_accessible) types.push("Visual Impairment");
  if (game.hearing_accessible) types.push("Hearing Impairment");
  if (game.motor_accessible) types.push("Mobility Impairment");
  if (game.cognitive_accessible) types.push("Cognitive Impairment");
  if (game.speech_accessible) types.push("Speech Impairment");
  return types;
};

export default function FavouriteGrid({
  games,
  selectedCategories,
  selectedAccessibility,
  selectedTags = [],
  searchQuery,
  sortOption,
  platformOption,
  userId,
  deleted,
  setDeleted,
}: Props) {
  const [gameList, setGameList] = useState<GameOverview[]>(games);

  const handleUnlike = async (gameId: number) => {
    try {
      const res = await fetch("/api/favourites/unlike", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, gameId }),
      });
      const data = await res.json();
      if (data.success) {
        setGameList((prev) => prev.filter((g) => g.game_id !== gameId));
        setDeleted(deleted + 1);
      } else {
        console.error("Failed to unlike:", data.error);
      }
    } catch (err) {
      console.error("Error unliking game:", err);
    }
  };

  const filteredGames = gameList.filter((game) => {
    const gameCategories = game.categories ? game.categories.split(",") : [];
    const gameTags = game.tags ? game.tags.split(",") : [];

    const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategories.length === 0 || gameCategories.some((cat) => selectedCategories.includes(cat));
    const gameAccessTypes = getAccessTypes(game);
    const matchesAccessibility =
      selectedAccessibility.length === 0 ||
      selectedAccessibility.some((type) => gameAccessTypes.includes(type));
    const matchesTags =
      selectedTags.length === 0 || gameTags.some((tag) => selectedTags.includes(tag));
    const matchesPlatform =
      platformOption === "Both" ||
      (platformOption === "iOS" && game.apple_available) ||
      (platformOption === "Android" && game.google_available);
    
    return (
        matchesSearch &&
        matchesCategory &&
        matchesAccessibility &&
        matchesTags &&
        matchesPlatform
      );
  });

  const sortedGames = [...filteredGames].sort((a, b) => {
    switch (sortOption) {
      case "A–Z":
        return a.title.localeCompare(b.title);
      case "Z–A":
        return b.title.localeCompare(a.title);
      case "Newest":
        return new Date(b.date_released).getTime() - new Date(a.date_released).getTime();
      case "Oldest":
        return new Date(a.date_released).getTime() - new Date(b.date_released).getTime();
      case "Highest Rated":
        return b.average_rating - a.average_rating;
      default:
        return 0;
    }
  });
  return (
    <section className={styles.gamesGrid}>
      {sortedGames.length === 0 ? (
        <p className={styles.noResults}>No games match your filters.</p>
      ) : (
        sortedGames.map((game) => {
          const gameCategories = game.categories ? game.categories.split(",") : [];
          const gameTags = game.tags ? game.tags.split(",") : [];
          const gameAccessibilities = getAccessTypes(game);
          const platforms = [
            game.apple_available ? "iOS" : null,
            game.google_available ? "Android" : null,
          ].filter(Boolean);
  
          // Construct a descriptive label for screen readers
          const articleDescription = `
          ${game.title}. 
          ${game.average_rating} stars. 
          Made by: ${game.developer}. 
          Includes: ${gameAccessibilities.join(", ") || "none"}. 
          Categories Includes: ${gameCategories.join(", ") || "none"}. 
          Tags Includes: ${gameTags.join(", ") || "none"}. 
          Available on: ${platforms.join(", ") || "none"}.
          `;
  
          return (
            <article
              key={game.game_id}
              className={styles["container"]}
              aria-label={articleDescription}
            >
              <Link
                href={`/games/${game.game_id}`}
                className={styles["results-container"]}
              >
                <div className={styles["results-thumbnail-container"]}>
                  <Image
                    className={styles["results-thumbnail"]}
                    aria-hidden={true}
                    src={`/${game.thumbnail}`}
                    width={158}
                    height={158}
                    alt={`${game.title} thumbnail`}
                  />
                </div>
  
                <div className={styles["results-details"]} aria-hidden={true}>
                  <div className={styles["title-row"]}>
                    <p className={styles["results-title"]} aria-hidden={true}>{game.title}</p>
  
                    <div aria-hidden={true}>
                      <PlatformTags
                        appleAvailable={game.apple_available}
                        googleAvailable={game.google_available}
                      />
                      <br />
                      <button
                        className={styles["like-button"]}
                        aria-label={`Unlike ${game.title}`}
                        aria-hidden={false}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleUnlike(game.game_id);
                        }}
                      >
                        <HeartIcon color="#EF4444" />
                      </button>
                    </div>
                  </div>
  
                  <p aria-hidden={true}>{game.developer}</p>
                  <GameTags
                    gameCategories={game.categories}
                    gameTags={game.tags}
                  />
                  <div aria-hidden={true}>
                    <StarRating aria-hidden={true} rating={game.average_rating} reviews={game.review_count || 0} />
                    <DisabilityTags
                      cognitive={game.cognitive_accessible}
                      hearing={game.hearing_accessible}
                      motor={game.motor_accessible}
                      speech={game.speech_accessible}
                      vision={game.vision_accessible}
                    />
                  </div>
                </div>
              </Link>
            </article>
          );
        })
      )}
    </section>
  );  
}
