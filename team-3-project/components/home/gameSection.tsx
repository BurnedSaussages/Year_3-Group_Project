/**
 * @module components/home/gameSection
 * @name GameSection
 * @description
 * A categorized section of accessibility games for the homepage.
 * 
 * Features:
 * - Displays an icon, title, and "View All" button.
 * - Renders a grid of GameCard components.
 * - "View All" button navigates to a filtered search page.
 * - Accepts a list of games with image, title, description, and ID.
 */

"use client";

import React, { ReactNode, JSX } from "react";
import { useRouter } from "next/navigation";
import GameCard from "./gameCard";
import styles from "../../styles/home.module.css";

/**
 * Represents a game item displayed in the section.
 */
export type Game = {
  /** Image URL of the game */
  image: string;
  /** Title of the game */
  title: string;
  /** Short description of the game */
  description: string;
  /** Unique identifier for the game */
  id: number;
};

/**
 * Props for the GameSection component.
 */
export type GameSectionProps = {
  icon: ReactNode;
  iconBg: string;
  title: string;
  viewAllColor: string;
  type: string;
  games: Game[];
};

/**
 * GameSection component.
 *
 * Renders a section of games with icon, title, "View All" button,
 * and a grid of GameCard components.
 *
 * @example
 * ```tsx
 * <GameSection
 *   icon={<EyeIcon color="var(--visual)" />}
 *   iconBg="icon-bg-visual"
 *   title="Visual Accessibility Games"
 *   viewAllColor="view-all-visual"
 *   type="Visual Impairment"
 *   games={visualGames}
 * />
 * ```
 *
 * @param {GameSectionProps} props - Component props
 * @returns {JSX.Element} Rendered game section
 */
const GameSection = ({
  icon,
  iconBg,
  title,
  viewAllColor,
  type,
  games,
}: GameSectionProps): JSX.Element => {
  const router = useRouter();

  /**
   * Handles the "View All" button click.
   * Navigates to the search page filtered by the provided type.
   *
   * @param {string} filterType - Accessibility filter type
   */
  const handleFilterClick = (filterType: string): void => {
    router.push(`/search?filter=${encodeURIComponent(filterType)}`);
  };

  return (
    <section className={styles["game-section"]}>
      <div className={styles["section-container"]}>
        {/* Section header with icon and title */}
        <div className={styles["section-header"]}>
          <div className={styles["section-title-wrapper"]}>
            <div className={`${styles["section-icon"]} ${styles[iconBg]}`}>
              <div className={styles["icon-inner"]}>{icon}</div>
            </div>
            <h2 className={styles["section-title"]}>{title}</h2>
          </div>

          {/* "View All" button */}
          <button
            className={`${styles["view-all-btn"]} ${styles[viewAllColor]}`}
            onClick={() => handleFilterClick(type)}
            aria-label={`view all ${title}`}
          >
            View All
          </button>
        </div>

        {/* Grid of GameCards */}
        <div className={styles["games-grid"]}>
          {games.map((game) => (
            <GameCard
              key={game.id}
              image={game.image}
              title={game.title}
              description={game.description}
              id={game.id}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default GameSection;
