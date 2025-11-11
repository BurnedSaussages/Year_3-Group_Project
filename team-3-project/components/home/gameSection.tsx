"use client";
import React, { ReactNode } from "react";
import GameCard from "./gameCard";
import styles from "../../styles/home.module.css";
import { useRouter } from "next/navigation";

type Game = {
  image: string;
  title: string;
  description: string;
  id: number;
};

type GameSectionProps = {
  icon: ReactNode;
  iconBg: string;
  title: string;
  viewAllColor: string;
  type: string;
  games: Game[];
};

function GameSection({ icon, iconBg, title, viewAllColor, type, games }: GameSectionProps) {
  const router = useRouter();
  const handleFilterClick = (filterType: string) => {
    router.push(
      `/search?filter=${encodeURIComponent(
        filterType
      )}`
    );
  };
  return (
    <section className={styles["game-section"]}>
      <div className={styles["section-container"]}>
        <div className={styles["section-header"]}>
          <div className={styles["section-title-wrapper"]}>
            <div className={`${styles["section-icon"]} ${styles[iconBg]}`}>
              <div className={styles["icon-inner"]}>{icon}</div>
            </div>
            <h2 className={styles["section-title"]}>{title}</h2>
          </div>
          <button className={`${styles["view-all-btn"]} ${styles[viewAllColor]}`} onClick={() => handleFilterClick(type)} aria-label={`view all ${title}`}>
            View All
          </button>
        </div>

        <div className={styles["games-grid"]}>
          {games.map((game, index) => (
            <GameCard
              key={index}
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
}

export default GameSection;
