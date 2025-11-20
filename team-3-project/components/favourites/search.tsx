"use client";

import { useEffect, useState } from "react";
import { Search, ChevronDown, X } from "lucide-react";
import styles from "../../styles/favourites.module.css";
import FavouriteGrid from "./grid";
import { GameOverview } from "@/app/lib/definitions";

interface Category {
  category_id: number;
  name: string;
}

interface Tag {
  tag_id: number;
  name: string;
}

interface AccessibilityItem {
  accessibility_id: number;
  name: string;
}

interface Props {
  games: GameOverview[];
  categories: Category[];
  accessibility: AccessibilityItem[];
  tags: Tag[];
  userId: number;
  deleted: number;
  setDeleted: (v: number) => void;
}

export default function FavouriteSearch({
  games,
  categories,
  accessibility,
  tags,
  userId,
  deleted,
  setDeleted,
}: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showAccessibilityModal, setShowAccessibilityModal] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);

  const [categoriesState, setCategoriesState] = useState<string[]>([]);
  const [accessibilityState, setAccessibilityState] = useState<string[]>([]);
  const [tagsState, setTagsState] = useState<string[]>([]);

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

            <button className={styles.filterButton} onClick={() => setShowTagModal(true)}>
              Tags <ChevronDown size={18} />
            </button>

            <div className={styles.sortWrapper}>
              <button
                className={styles.filterButton}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSortDropdown((prev) => !prev);
                }}
              >
                Sort <ChevronDown size={18} />
              </button>

              {showSortDropdown && (
                <div className={styles.sortDropdown}>
                  {sortOptions.map((option) => (
                    <div
                      key={option}
                      className={`${styles.sortOption} ${sortOption === option ? styles.selected : ""}`}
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
            </div>
          </div>
        </div>
      </section>

      {/* Category Modal */}
      {showCategoryModal && (
        <div className={styles.modalOverlay} onClick={() => setShowCategoryModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeIcon} onClick={() => setShowCategoryModal(false)}>
              <X size={22} />
            </button>
            <h2>Select Categories</h2>
            <div className={styles.modalGrid}>
              {categories.map((cat) => (
                <div
                  key={cat.category_id}
                  className={`${styles.circleOption} ${
                    categoriesState.includes(cat.name) ? styles.selected : ""
                  }`}
                  onClick={() => toggleSelection(cat.name, categoriesState, setCategoriesState)}
                >
                  {cat.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Accessibility Modal */}
      {showAccessibilityModal && (
        <div className={styles.modalOverlay} onClick={() => setShowAccessibilityModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeIcon} onClick={() => setShowAccessibilityModal(false)}>
              <X size={22} />
            </button>
            <h2>Select Accessibility</h2>
            <div className={styles.modalGrid}>
              {accessibility.map((item) => (
                <div
                  key={item.accessibility_id}
                  className={`${styles.circleOption} ${
                    accessibilityState.includes(item.name) ? styles.selected : ""
                  }`}
                  onClick={() => toggleSelection(item.name, accessibilityState, setAccessibilityState)}
                >
                  {item.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tags Modal */}
      {showTagModal && (
        <div className={styles.modalOverlay} onClick={() => setShowTagModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeIcon} onClick={() => setShowTagModal(false)}>
              <X size={22} />
            </button>
            <h2>Select Tags</h2>
            <div className={styles.modalGrid}>
              {tags.map((tag) => (
                <div
                  key={tag.tag_id}
                  className={`${styles.circleOption} ${tagsState.includes(tag.name) ? styles.selected : ""}`}
                  onClick={() => toggleSelection(tag.name, tagsState, setTagsState)}
                >
                  {tag.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Favourite Grid */}
      <FavouriteGrid
        games={games}
        selectedCategories={categoriesState}
        selectedAccessibility={accessibilityState}
        selectedTags={tagsState}
        searchQuery={searchQuery}
        sortOption={sortOption}
        userId={userId}
        deleted={deleted}
        setDeleted={setDeleted}
      />
    </>
  );
}
