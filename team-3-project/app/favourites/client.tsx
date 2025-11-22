/**
 * @module app/favourites/client
 * @name FavouritesClient
 * @description
 * Client-side component for the Favourites page.
 * Displays the title section and search/filter controls for the user's saved games.
 * Tracks the number of deleted/unliked games and passes it down to child components.
 */

"use client";

import { useState } from "react";
import FavouriteTitle from "@/components/favourites/title";
import FavouriteSearch from "@/components/favourites/search";
import styles from "@/styles/favourites.module.css";
import { GameOverview } from "@/app/lib/definitions";

/**
 * Props for the FavouritesClient component.
 */
export interface FavouritesClientProps {
  /** List of all games to display */
  games: GameOverview[];
  /** List of available categories */
  categories: { category_id: number; name: string }[];
  /** List of accessibility options */
  accessibilities: { accessibility_id: number; name: string }[];
  /** List of tags */
  tags: { tag_id: number; name: string }[];
  /** Current user ID */
  userId: number;
}

/**
 * FavouritesClient component.
 *
 * Renders the favourites page UI, including:
 * - The title section (`FavouriteTitle`) showing number of saved games
 * - The interactive search/filter section (`FavouriteSearch`)
 * - Tracks deleted/unliked games locally
 *
 * @param {FavouritesClientProps} props - Component props
 * @returns {JSX.Element} The client-side favourites page content
 *
 * @example
 * ```tsx
 * <FavouritesClient
 *   games={games}
 *   categories={categories}
 *   accessibilities={accessibilities}
 *   tags={tags}
 *   userId={1}
 * />
 * ```
 */
export default function FavouritesClient({
  games,
  categories,
  accessibilities,
  tags,
  userId,
}: FavouritesClientProps) {
  /**
   * Local state tracking the number of deleted/unliked games.
   */
  const [deleted, setDeleted] = useState(0);

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        {/* Title section showing saved games count */}
        <FavouriteTitle games={games} deleted={deleted} />

        {/* Search/filter controls */}
        <FavouriteSearch
          games={games}
          categories={categories}
          accessibility={accessibilities}
          tags={tags}
          userId={userId}
          deleted={deleted}
          setDeleted={setDeleted}
        />
      </main>
    </div>
  );
}
