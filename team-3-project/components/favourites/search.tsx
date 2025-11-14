"use client";

import { useState } from "react";
import { Search, ChevronDown, X } from "lucide-react";
import styles from "../../styles/favourites.module.css";
import FavouriteGrid from "./grid";
import { Game } from "../../app/lib/scripts/favourites";

interface Props {
  games: Game[];
  selectedCategories: string[];
  selectedAccessibility: string[];
}

export default function FavouriteSearch({ games, selectedCategories, selectedAccessibility }: Props) {
  const [searchQuery, setSearchQuery] = useState("");

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showAccessibilityModal, setShowAccessibilityModal] = useState(false);

  return (
    <>
      <section className={styles.searchSection}>
        <div className={styles.searchContent}>
          <div className={styles.searchInputWrapper}>
            <Search className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search your saved games..."
              className={styles.searchInput}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className={styles.filterGroup}>
            <button className={styles.filterButton} onClick={() => setShowCategoryModal(true)}>
              Categories <ChevronDown size={18} />
            </button>

            <button className={styles.filterButton} onClick={() => setShowAccessibilityModal(true)}>
              Accessibility <ChevronDown size={18} />
            </button>
          </div>
        </div>
      </section>

      {showCategoryModal && (
        <div className={styles.modalOverlay} onClick={() => setShowCategoryModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeIcon} onClick={() => setShowCategoryModal(false)}>
              <X size={22} />
            </button>
            <h2>Select Categories</h2>

            <div className={styles.modalGrid}>
              {selectedCategories.map((cat) => (
                <div key={cat} className={styles.circleOption}>
                  {cat}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showAccessibilityModal && (
        <div className={styles.modalOverlay} onClick={() => setShowAccessibilityModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeIcon} onClick={() => setShowAccessibilityModal(false)}>
              <X size={22} />
            </button>
            <h2>Select Accessibility</h2>

            <div className={styles.modalGrid}>
              {selectedAccessibility.map((item) => (
                <div key={item} className={styles.circleOption}>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <FavouriteGrid
        games={games}
        selectedCategories={selectedCategories}
        selectedAccessibility={selectedAccessibility}
        searchQuery={searchQuery}
      />
    </>
  );
}
