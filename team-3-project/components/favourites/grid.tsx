import { StarIcon, HeartIcon } from "lucide-react";
import Link from "next/link";
import styles from "../../styles/favourites.module.css"
import { Game } from "../../app/lib/scripts/favourites";

interface Props {
  games: Game[];
  selectedCategories: string[];
  selectedAccessibility: string[];
  searchQuery: string;
}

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

export default function FavouriteGrid({ games, selectedCategories, selectedAccessibility, searchQuery }: Props) {
    const filteredGames = games.filter((game) => {
      const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategories.length === 0 ||
        game.categories.some((cat) => selectedCategories.includes(cat));
      const matchesAccessibility =
        selectedAccessibility.length === 0 ||
        selectedAccessibility.includes(game.access_type);
      return matchesSearch && matchesCategory && matchesAccessibility;
    });
  
  return (
        <section className={styles.gamesGrid}>
          {filteredGames.length === 0 ? (
            <p className={styles.noResults}>No games match your filters.</p>
          ) : (
            filteredGames.map((game) => (
              <article key={game.id} className={styles.gameCard}>
                <img src={game.image} alt={game.title} className={styles.gameImage} />
                <div className={styles.gameContent}>
                  <div className={styles.gameHeader}>
                    <h2 className={styles.gameTitle}>{game.title}</h2>
                    <button className={styles.likeButton} aria-label="Unlike game">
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

                  <Link href="/review" passHref>
                    <button className={styles.reviewButton}>Review This Game</button>
                  </Link>
                </div>
              </article>
            ))
          )}
        </section>
  )
}