/**
 * @module components/gameCard
 * @name GameCard
 * @description
 * A card component that displays a game's image, title, and description.
 * Clicking the card navigates to the review page for the given game.
 */

import React from "react";
import Link from "next/link";
import styles from "../../styles/home.module.css";

export type GameCardProps = {
  /** URL of the game's image */
  image: string;
  /** Title of the game */
  title: string;
  /** Short description of the game */
  description: string;
  /** Unique identifier for the game */
  id: number;
};

/**
 * GameCard component.
 *
 * @param {GameCardProps} props - Props for the game card.
 * @returns {JSX.Element} The rendered game card.
 *
 * @example
 * ```tsx
 * <GameCard
 *   id={1}
 *   image="/images/game.png"
 *   title="Memory Quest"
 *   description="A fun cognitive game for memory training."
 * />
 * ```
 */
const GameCard: React.FC<GameCardProps> = ({ image, title, description, id }) => {
  return (
    <Link
      href={{
        pathname: "/review",
        query: { id: id }, // Pass the game ID via query params
      }}
      className={styles["game-card"]}
    >
      <div className={styles["game-image-wrapper"]}>
        <img src={image} alt={title} className={styles["game-image"]} />
      </div>
      <div className={styles["game-content"]}>
        <h3 className={styles["game-title"]}>{title}</h3>
        <p className={styles["game-description"]}>{description}</p>
      </div>
    </Link>
  );
};

export default GameCard;
