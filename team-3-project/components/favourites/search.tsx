"use client";

import { useEffect, useState } from "react";
import { Search, ChevronDown, X } from "lucide-react";
import styles from "../../styles/favourites.module.css";
import FavouriteGrid from "./grid";
import { Game } from "../../app/lib/scripts/favourites";

interface Props {
  games: Game[];
  selectedCategories: string[];
  selectedAccessibility: string[];
  userId: number;
  deleted: number;
  setDeleted: (v: number) => void;
}

export default function FavouriteSearch({ games, selectedCategories, selectedAccessibility, userId, deleted, setDeleted }: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showAccessibilityModal, setShowAccessibilityModal] = useState(false);
  const [selectedCategoriesState, setSelectedCategoriesState] = useState<string[]>([]);
  const [selectedAccessibilityState, setSelectedAccessibilityState] = useState<string[]>([]);
  
  const sortOptions = ["A–Z", "Z–A", "Newest", "Oldest", "Highest Rated"];
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [sortOption, setSortOption] = useState("A–Z");

  
  const toggleSelection = (value: string, list: string[], setList: (v: string[]) => void) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  useEffect(() => {
    const handleClickOutside = () => setShowSortDropdown(false);
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  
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

            <button className={styles.filterButton} onClick={(e) => {
              e.stopPropagation();
              setShowSortDropdown((prev) => !prev);
            }}>
              Sort <ChevronDown size={18} />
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
                <div
                  key={cat}
                  className={`${styles.circleOption} ${
                    selectedCategoriesState.includes(cat) ? styles.selected : ""
                  }`}
                  onClick={() =>
                    toggleSelection(cat, selectedCategoriesState, setSelectedCategoriesState)
                  }
                >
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
                <div
                  key={item}
                  className={`${styles.circleOption} ${
                    selectedAccessibilityState.includes(item) ? styles.selected : ""
                  }`}
                  onClick={() =>
                    toggleSelection(item, selectedAccessibilityState, setSelectedAccessibilityState)
                  }
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showSortDropdown && (
        <div className={styles.sortDropdown}>
          {sortOptions.map((option) => (
            <div
              key={option}
              className={`${styles.sortOption} ${
                sortOption === option ? styles.selected : ""
              }`}
              onClick={() => {
                setSortOption(option);
                setShowSortDropdown(false);
              }}
            >
              {option}
            </div>
          ))}
        </div>
      )}

      <FavouriteGrid
        games={games}
        selectedCategories={selectedCategoriesState}
        selectedAccessibility={selectedAccessibilityState}
        searchQuery={searchQuery}
        sortOption={sortOption} 
        userId={userId}
        deleted={deleted}
        setDeleted={setDeleted}
        />
    </>
  );
}
