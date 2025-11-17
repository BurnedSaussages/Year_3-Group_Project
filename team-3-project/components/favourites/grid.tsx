"use client";

import { StarIcon, HeartIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import styles from "../../styles/favourites.module.css";
import { Game } from "../../app/lib/scripts/favourites";

interface Props {
  games: Game[];
  selectedCategories: string[];
  selectedAccessibility: string[];
  searchQuery: string;
  sortOption: string;
  userId: number;
  deleted: number;
  setDeleted: (v: number) => void;
}

export default function FavouriteGrid({
  games,
  selectedCategories,
  selectedAccessibility,
  searchQuery,
  sortOption,
  userId,
  deleted,
  setDeleted,
}: Props) {
  const [gameList, setGameList] = useState<Game[]>(games);

  const handleUnlike = async (gameId: number) => {
    try {
      const res = await fetch("../../api/favourites/unlike", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, gameId }),
      });
      const data = await res.json();
      if (data.success) {
        setGameList((prev) => prev.filter((g) => g.id !== gameId));
        setDeleted(deleted + 1);
      } else {
        console.error("Failed to unlike:", data.error);
      }
    } catch (err) {
      console.error("Error unliking game:", err);
    }
  };  

  const filteredGames = gameList.filter((game) => {
    const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategories.length === 0 || game.categories.some((cat) => selectedCategories.includes(cat));
    const matchesAccessibility =
      selectedAccessibility.length === 0 || selectedAccessibility.includes(game.access_type);
    return matchesSearch && matchesCategory && matchesAccessibility;
  });

  const sortedGames = [...filteredGames].sort((a, b) => {
    switch (sortOption) {
      case "A–Z":
        return a.title.localeCompare(b.title);
      case "Z–A":
        return b.title.localeCompare(a.title);
      case "Newest":
        return new Date(b.release_date).getTime() - new Date(a.release_date).getTime();
      case "Oldest":
        return new Date(a.release_date).getTime() - new Date(b.release_date).getTime();
      case "Highest Rated":
        return b.rating - a.rating;
      default:
        return 0;
    }
  });

  const getBadgeClass = (accessType: string) => {
    switch (accessType) {
      case "Visual Impairment": return styles.badgeVisual;
      case "Cognitive Impairment": return styles.badgeCognitive;
      case "Mobility Impairment": return styles.badgeMobility;
      case "Hearing Impairment": return styles.badgeHearing;
      case "Speech Impairment": return styles.badgeSpeech;
      default: return styles.badgeVisual;
    }
  };

  return (
    <section className={styles.gamesGrid}>
      {sortedGames.length === 0 ? (
        <p className={styles.noResults}>No games match your filters.</p>
      ) : (
        sortedGames.map((game) => (
          <article
            key={game.id}
            className={styles.gameCard}
            tabIndex={0}
            aria-label={`${game.title}. ${game.description}. Accessibility features: ${game.access_type}. Rating: ${game.rating.toFixed(1)} stars.`}
          >
            <img src={game.image} alt={game.title} className={styles.gameImage} />

            <div className={styles.gameContent}>
              <div className={styles.gameHeader}>
                <h2 className={styles.gameTitle}>{game.title}</h2>

                <button
                  className={styles.likeButton}
                  aria-label={`Unlike ${game.title}`}
                  onClick={() => handleUnlike(game.id)}
                >
                  <HeartIcon color="#EF4444" className={styles.icon} />
                </button>
              </div>

              <p className={styles.gameDescription}>{game.description}</p>

              <div className={styles.gameFooter}>
                <span className={`${styles.badge} ${getBadgeClass(game.access_type)}`}>
                  {game.access_type}
                </span>

                <div className={styles.rating}>
                  <StarIcon color="#FBBF24" className={styles.icon} />
                  <span className={styles.ratingText}>{game.rating.toFixed(1)}</span>
                </div>
              </div>

              <Link href={{ pathname: "/review", query: { id: game.id } }} passHref tabIndex={-1}>
                <button className={styles.reviewButton} aria-label={`Review ${game.title}`}>
                  Review This Game
                </button>
              </Link>
            </div>
          </article>
        ))
      )}
    </section>
  );
}
