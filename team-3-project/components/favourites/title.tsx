"use client";

import styles from "../../styles/favourites.module.css";
import { Game } from "../../app/lib/scripts/favourites";

interface Props {
  games: Game[];
  deleted: number;
}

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
