/**
 * @module components/favourites/search
 * @name FavouriteSearch
 * @description
 * Component for searching and filtering a user's favourite games.
 * Provides:
 * - Search input for saved games
 * - Filters by categories, accessibility options, tags, and platform
 * - Sort dropdown
 * - Voice commands to control filters
 * - Modals with focus trap for keyboard accessibility
 *
 * Designed for both desktop and mobile; modals scroll if content exceeds screen height.
 */

"use client";

import { SetStateAction, useEffect, useState } from "react";
import { Search, ChevronDown, X } from "lucide-react";
import styles from "../../styles/favourites.module.css";
import FavouriteGrid from "./grid";
import { GameOverview } from "@/app/lib/definitions";
import FocusTrap from "focus-trap-react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";

/**
 * Represents a game category.
 */
interface Category {
  category_id: number;
  name: string;
}

/**
 * Represents a tag for a game.
 */
interface Tag {
  tag_id: number;
  name: string;
}

/**
 * Represents an accessibility feature for a game.
 */
interface AccessibilityItem {
  accessibility_id: number;
  name: string;
}

/**
 * Props accepted by the FavouriteSearch component.
 */
interface Props {
  games: GameOverview[];
  categories: Category[];
  accessibility: AccessibilityItem[];
  tags: Tag[];
  userId: number;
  deleted: number;
  setDeleted: (v: number) => void;
}

/**
 * FavouriteSearch component.
 *
 * Handles search input, filtering by categories, tags, accessibility, and platform,
 * sorting, and voice commands for accessibility.
 *
 * @param {Props} props - Component props
 * @param {GameOverview[]} props.games - List of games
 * @param {Category[]} props.categories - Available categories
 * @param {AccessibilityItem[]} props.accessibility - Available accessibility options
 * @param {Tag[]} props.tags - Available tags
 * @param {number} props.userId - Current user ID
 * @param {number} props.deleted - Counter to trigger re-render when games are deleted
 * @param {(v: number) => void} props.setDeleted - Setter for deleted counter
 *
 * @example
 * ```tsx
 * <FavouriteSearch
 *   games={games}
 *   categories={categories}
 *   accessibility={accessibility}
 *   tags={tags}
 *   userId={1}
 *   deleted={0}
 *   setDeleted={setDeleted}
 * />
 * ```
 *
 * @returns {JSX.Element} The search and filter UI with the favourite games grid
 */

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
  const [showPlatformDropdown, setShowPlatformDropdown] = useState(false);
  const [platformOption, setPlatformOption] = useState("Either");  
  const [categoriesState, setCategoriesState] = useState<string[]>([]);
  const [accessibilityState, setAccessibilityState] = useState<string[]>([]);
  const [tagsState, setTagsState] = useState<string[]>([]);
  const platformOptions = ["iOS", "Android", "Both", "Either"];
  const sortOptions = ["A–Z", "Z–A", "Newest", "Oldest", "Highest Rated"];  
  const sortDescriptions: Record<string, string> = {
    "A–Z": "Ascending alphabetical",
    "Z–A": "Descending alphabetical",
    "Newest": "Newest",
    "Oldest": "Oldest",
    "Highest Rated": "Highest rated",
  };
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [sortOption, setSortOption] = useState("A–Z");

  /**
   * Array of voice navigation commands used by speech recognition.
   * 
   * Each command includes:
   * - `command`: An array of trigger phrases.
   * - `callback`: Function executed when a phrase is recognized.
   * - `matchInterim` (optional): Enables faster interim matching for responsiveness.
   */

  const commands: any[] = [
    { command: ["search *", "search for *"], callback: (query: string) => setSearchQuery(query) },
    
    { command: ["categories", "open categories"], callback: () => setShowCategoryModal(true) },
    { command: ["accessibilities", "open accessibilities"], callback: () => setShowAccessibilityModal(true) },
    { command: ["tags", "open tags"], callback: () => setShowTagModal(true) },
    { command: ["sort", "open sort"], callback: () => setShowSortDropdown(true) },
    { command: ["platform", "open platform"], callback: () => setShowPlatformDropdown(true) },
  
    { command: ["iOS"], callback: () => setPlatformOption("iOS") },
    { command: ["android"], callback: () => setPlatformOption("Android") },
    { command: ["both"], callback: () => setPlatformOption("Both") },
    { command: ["either"], callback: () => setPlatformOption("Either") },

    ...categories.map((cat) => ({
      command: cat.name.toLowerCase(),
      callback: () => toggleSelection(cat.name, categoriesState, setCategoriesState),
    })),
  
    ...accessibility.map((item) => ({
      command: item.name.toLowerCase(),
      callback: () => toggleSelection(item.name, accessibilityState, setAccessibilityState),
    })),
  
    ...tags.map((tag) => ({
      command: tag.name.toLowerCase(),
      callback: () => toggleSelection(tag.name, tagsState, setTagsState),
    })),
  
    ...sortOptions.map((option) => ({
      command: [option.toLowerCase(), sortDescriptions[option].toLowerCase()],
      callback: () => setSortOption(option),
    })),
  ];
  
    /**
   * Toggles selections and popups.
   */
  const toggleSelection = (value: string, list: string[], setList: (v: string[]) => void) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };
  
  const { browserSupportsSpeechRecognition} = useSpeechRecognition({ commands });

  /**
   * Initializes continuous speech recognition when supported by the browser.
   * Automatically begins listening for navigation-related voice commands.
   */

  useEffect(() => {
    if (browserSupportsSpeechRecognition) {
      SpeechRecognition.startListening({ continuous: true });
    }
  }, [browserSupportsSpeechRecognition]);

  /**
   * Handles escape key and click off's when sorting filters and sorts.
   */
  useEffect(() => {
    const handleClickOutside = () => setShowSortDropdown(false);
    if (showSortDropdown) {
      window.addEventListener("click", handleClickOutside);
    }
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);
  
  useEffect(() => {
    const handleClickOutside = () => setShowPlatformDropdown(false);
    if (showPlatformDropdown) {
      window.addEventListener("click", handleClickOutside);
    }
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showCategoryModal) setShowCategoryModal(false);
        if (showAccessibilityModal) setShowAccessibilityModal(false);
        if (showTagModal) setShowTagModal(false);
        if (showPlatformDropdown) setShowPlatformDropdown(false);
        if (showSortDropdown) setShowSortDropdown(false);
      }
    };
  
    if (
      showCategoryModal ||
      showAccessibilityModal ||
      showTagModal ||
      showPlatformDropdown ||
      showSortDropdown
    ) {
      window.addEventListener("keydown", handleEsc);
    }
  
    return () => window.removeEventListener("keydown", handleEsc);
  }, [
    showCategoryModal,
    showAccessibilityModal,
    showTagModal,
    showPlatformDropdown,
    showSortDropdown,
  ]);
  
  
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
            {/* Categories */}
            <button
              className={styles.filterButton}
              onClick={() => setShowCategoryModal(true)}
            >
              Categories <ChevronDown size={18} />
            </button>

            {/* Accessibility */}
            <button
              className={styles.filterButton}
              onClick={() => setShowAccessibilityModal(true)}
            >
              Accessibility <ChevronDown size={18} />
            </button>

            {/* Tags */}
            <button
              className={styles.filterButton}
              onClick={() => setShowTagModal(true)}
            >
              Tags <ChevronDown size={18} />
            </button>

            {/* Platform */}
            <div style={{ position: "relative" }}>
              <button
                className={styles.filterButton}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowPlatformDropdown((prev) => !prev);
                }}
              >
                Platform <ChevronDown size={18} />
              </button>

              {showPlatformDropdown && (
                <FocusTrap focusTrapOptions={{ clickOutsideDeactivates: true, escapeDeactivates: true }}>
                  <div className={styles.sortDropdown}>
                    {platformOptions.map((option) => (
                      <div
                        key={option}
                        tabIndex={0}
                        className={`${styles.sortOption} ${platformOption === option ? styles.sortSelected : ""}`}
                        onClick={() => {
                          setPlatformOption(option);
                          setShowPlatformDropdown(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setPlatformOption(option);
                            setShowPlatformDropdown(false);
                          }
                        }}
                      >
                        {option}
                      </div>
                    ))}
                  </div>
                </FocusTrap>
              )}
            </div>

            {/* Sort */}
            <div style={{ position: "relative" }}>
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
                <FocusTrap focusTrapOptions={{ clickOutsideDeactivates: true, escapeDeactivates: true }}>
                  <div className={styles.sortDropdown}>
                    {sortOptions.map((option) => (
                      <div
                        key={option}
                        tabIndex={0}
                        className={`${styles.sortOption} ${sortOption === option ? styles.sortSelected : ""}`}
                        aria-label={sortDescriptions[option]}
                        onClick={() => {
                          setSortOption(option);
                          setShowSortDropdown(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSortOption(option);
                            setShowSortDropdown(false);
                          }
                        }}
                      >
                        {option}
                      </div>
                    ))}
                  </div>
                </FocusTrap>
              )}
            </div>
          </div>

        </div>
      </section>

      {/* Category Modal */}
      {showCategoryModal && (
        <div className={styles.modalOverlay} onClick={() => setShowCategoryModal(false)}>
          <FocusTrap>
            <div area-label={"close category filter"} className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <button className={styles.closeIcon} onClick={() => setShowCategoryModal(false)} aria-label="Close Categories">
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
                    tabIndex={0}
                  >
                    {cat.name}
                  </div>
                ))}
              </div>
            </div>
          </FocusTrap>
        </div>
      )}
      {/* Accessibility Modal */}
      {showAccessibilityModal && (
        <div className={styles.modalOverlay} onClick={() => setShowAccessibilityModal(false)}>
          <FocusTrap>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <button className={styles.closeIcon} onClick={() => setShowAccessibilityModal(false)} aria-label="Close Accessibilities">
                <X size={22} />
              </button>
              <h2>Select Accessibility</h2>
              <div className={styles.modalGrid}>
                {accessibility.map((item) => (
                  <div
                    key={item.accessibility_id}
                    role="button"
                    tabIndex={0}
                    className={`${styles.circleOption} ${
                      accessibilityState.includes(item.name) ? styles.selected : ""
                    }`}
                    onClick={() => toggleSelection(item.name, accessibilityState, setAccessibilityState)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleSelection(item.name, accessibilityState, setAccessibilityState);
                      }
                    }}
                  >
                    {item.name}
                  </div>
                ))}
              </div>
            </div>
          </FocusTrap>
        </div>
      )}

      {/* Tags Modal */}
      {showTagModal && (
        <div className={styles.modalOverlay} onClick={() => setShowTagModal(false)}>
          <FocusTrap>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <button className={styles.closeIcon} onClick={() => setShowTagModal(false)} aria-label="Close Tags">
                <X size={22} />
              </button>
              <h2>Select Tags</h2>
              <div className={styles.modalGrid}>
                {tags.map((tag) => (
                  <div
                    key={tag.tag_id}
                    role="button"
                    tabIndex={0}
                    className={`${styles.circleOption} ${tagsState.includes(tag.name) ? styles.selected : ""}`}
                    onClick={() => toggleSelection(tag.name, tagsState, setTagsState)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleSelection(tag.name, tagsState, setTagsState);
                      }
                    }}
                  >
                    {tag.name}
                  </div>
                ))}
              </div>
            </div>
          </FocusTrap>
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
        platformOption={platformOption}
        userId={userId}
        deleted={deleted}
        setDeleted={setDeleted}
      />
    </>
  );
}
