/**
 * @module components/favourites/grid
 * @name FavouriteGrid
 * @description
 * Displays a grid of the user's favourite games with filtering, sorting, and accessibility information.
 * Each game is rendered as an accessible `<article>` with screen reader-friendly description.
 * Includes functionality to unlike a game and update the total count dynamically.
 */

"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { HeartIcon } from "lucide-react";
import PlatformTags from "@/components/games/tags/platformTags";
import GameTags from "@/components/games/tags/gameTags";
import DisabilityTags from "@/components/games/tags/disabilityTags";
import StarRating from "@/components/games/starRating";
import styles from "@/styles/games.module.css";
import { GameOverview } from "@/app/lib/definitions";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { useRouter } from "next/navigation";

/**
 * Props for FavouriteGrid component.
 */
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

/**
 * Returns an array of accessibility types a game supports.
 *
 * @param {GameOverview} game - Game object
 * @returns {string[]} List of accessibility features
 */
const getAccessTypes = (game: GameOverview) => {
  const types: string[] = [];
  if (game.vision_accessible) types.push("Visual Impairment");
  if (game.hearing_accessible) types.push("Hearing Impairment");
  if (game.motor_accessible) types.push("Mobility Impairment");
  if (game.cognitive_accessible) types.push("Cognitive Impairment");
  if (game.speech_accessible) types.push("Speech Impairment");
  return types;
};

/**
 * FavouriteGrid component.
 *
 * Renders a list of games filtered by categories, accessibility, tags, search query, and platform.
 * Provides sorting options and allows users to unlike games.
 * Each game is rendered as an `<article>` with a descriptive `aria-label` for screen readers.
 *
 * @param {Props} props - Component props
 * @returns {JSX.Element} The rendered grid of games
 *
 * @example
 * ```tsx
 * <FavouriteGrid
 *   games={gamesList}
 *   selectedCategories={["Puzzle", "Adventure"]}
 *   selectedAccessibility={["Visual Impairment"]}
 *   selectedTags={["Indie"]}
 *   searchQuery="Maze"
 *   sortOption="A–Z"
 *   platformOption="Both"
 *   userId={1}
 *   deleted={0}
 *   setDeleted={setDeletedCount}
 * />
 * ```
 */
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
  const router = useRouter()

  /**
   * Handles unliking a game via API and updates state.
   *
   * @param {number} gameId - ID of the game to unlike
   */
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
        setDeleted(deleted - 1);
      } else {
        console.error("Failed to unlike:", data.error);
      }
    } catch (err) {
      console.error("Error unliking game:", err);
    }
  }  

  const unlikeRef = React.useRef<((id: number) => void) | null>(null);

  useEffect(() => {
    unlikeRef.current = handleUnlike;
  }, [handleUnlike]);
  
  const commands = React.useMemo(() => [{
    command: ["unlike *", "remove favourite *"],
    callback: (spokenName: string) => {
      const match = gameList.find(
        g => g.title.toLowerCase() === spokenName.toLowerCase()
      );
      if (match && unlikeRef.current) unlikeRef.current(match.game_id);
    },
  }], [gameList]);
  
  const { browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });
  
  useEffect(() => {
    if (browserSupportsSpeechRecognition) {
      SpeechRecognition.startListening({ continuous: true });
    }
  }, [browserSupportsSpeechRecognition]);
  

  // Filter games based on search, categories, accessibility, tags, and platform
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
    const matchesPlatform = (() => {
      switch (platformOption) {
        case "iOS":
          return game.apple_available;
        case "Android":
          return game.google_available;
        case "Both":
          return game.apple_available && game.google_available;
        case "Either":
        default:
          return true;
      }
    })();
    return matchesSearch && matchesCategory && matchesAccessibility && matchesTags && matchesPlatform;
  });

  // Sort filtered games according to the selected option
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
            <article key={game.game_id} className={styles.container} aria-label={articleDescription}>
              <div onClick={() => router.push(`/games/${game.game_id}`)} className={styles["results-container"]}>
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
                      <PlatformTags appleAvailable={game.apple_available} googleAvailable={game.google_available} />
                      <br />
                      <button
                        className={styles["like-button"]}
                        aria-label={`Unlike ${game.title}`}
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
                  <GameTags gameCategories={game.categories} gameTags={game.tags} />
                  <div aria-hidden={true}>
                    <StarRating rating={game.average_rating} reviews={game.review_count || 0} />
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
            </article>
          );
        })
      )}
    </section>
  );
}
