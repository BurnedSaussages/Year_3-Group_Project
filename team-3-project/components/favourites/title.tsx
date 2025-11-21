/**
 * @module components/favourites/title
 * @name FavouriteTitle
 * @description
 * Displays the title section for the user's saved games.
 * Shows a heading, a descriptive subtitle, and a statistics box with the total number of saved games.
 * Automatically updates the total when the `deleted` prop changes.
 */

"use client";

import styles from "@/styles/favourites.module.css";
import { GameOverview } from "@/app/lib/definitions";

/**
 * Props for the FavouriteTitle component.
 */
interface Props {
  games: GameOverview[];
  deleted: number;
}

/**
 * FavouriteTitle component.
 *
 * Displays the title and description for the favourite games section,
 * along with a stats box showing the total saved games count.
 *
 * @param {Props} props - Component props
 * @param {GameOverview[]} props.games - Array of saved games
 * @param {number} props.deleted - Number of deleted games to adjust total count
 *
 * @example
 * ```tsx
 * <FavouriteTitle games={savedGames} deleted={deletedCount} />
 * ```
 *
 * @returns {JSX.Element} A section containing the title, description, and games statistics
 */
export default function FavouriteTitle({ games, deleted }: Props) {
  return (
    <section className={styles.titleSection}>
      <div className={styles.titleRow}>
        <div className={styles.titleContent}>
          <h1>Your Saved Games</h1>
          <p>Discover and play mobile games designed with accessibility in mind</p>
        </div>
        <div className={styles.statsBox}>
          <p className={styles.statsNumber}>{games.length + deleted}</p>
          <p className={styles.statsLabel}>Games saved</p>
        </div>
      </div>
    </section>
  );
}
