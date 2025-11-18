/**
 * @module components/home/heroSection
 * @name HeroSection
 * @description
 * The hero section for the homepage. 
 * 
 * Features:
 * - Displays the main heading and subtitle.
 * - Search input for finding accessible games.
 * - Accessibility filter buttons (Visual, Hearing, Mobility, Cognitive, Speech).
 * - Voice navigation via speech recognition for filter selection.
 * - Navigates users to the search page with query and filter parameters.
 */

"use client";

import React, { FC, JSX, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../../styles/home.module.css";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import HandIcon from "../icons/handIcon";
import BrainIcon from "../icons/brainIcon";
import EarIcon from "../icons/earIcon";
import EyeIcon from "../icons/eyeIcon";
import SpeechIcon from "../icons/speechIcon";

/**
 * Represents a voice command used in speech recognition.
 * 
 * @typedef {Object} VoiceCommand
 * @property {string[]} command - Array of trigger phrases.
 * @property {() => void} callback - Function executed when a phrase is recognized.
 */
type VoiceCommand = {
  command: string[];
  callback: (...args: any[]) => void;};

/**
 * HeroSection component.
 *
 * Renders the homepage hero section with heading, subtitle, search input,
 * filter buttons, and voice recognition navigation.
 *
 * @example
 * ```tsx
 * <HeroSection />
 * ```
 *
 * @returns {JSX.Element} The hero section JSX element.
 */
const HeroSection: FC = (): JSX.Element => {
  const router = useRouter();

  /** State for search input text */
  const [searchText, setSearchText] = useState<string>("");

  /**
   * Array of voice commands for speech recognition.
   * Each command triggers a filter navigation.
   */
  const commands: VoiceCommand[] = [
    { command: ["Visual"], callback: () => router.push(`/games?filter=Visual+Impairment`) },
    { command: ["Hearing"], callback: () => router.push(`/games?filter=Hearing+Impairment`) },
    { command: ["Mobility"], callback: () => router.push(`/games?filter=Mobility+Impairment`) },
    { command: ["Cognitive"], callback: () => router.push(`/games?filter=Cognitive+Impairment`) },
    { command: ["Speech"], callback: () => router.push(`/games?filter=Speech+Impairment`) },

    { command: ["Search for *", "Search *"], callback: (search: any) => router.push(`/games?query=${search}`) },
  ];

  /** Checks if the browser supports speech recognition */
  const { browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });

  /**
   * Initializes continuous speech recognition when supported by the browser.
   */
  useEffect(() => {
    if (browserSupportsSpeechRecognition) {
      SpeechRecognition.startListening({ continuous: true });
    }
  }, [browserSupportsSpeechRecognition]);

  /**
   * Handles search input submission.
   * Navigates to the search page with the query parameter.
   */
  const handleSearch = (): void => {
    router.push(`/games?query=${encodeURIComponent(searchText)}`);
  };

  /**
   * Handles clicking a filter button.
   * Navigates to the search page with query and filter parameters.
   * 
   * @param {string} filterType - The type of accessibility filter selected
   */
  const handleFilterClick = (filterType: string): void => {
    router.push(
        `/games?query=${encodeURIComponent(searchText)}&disability=${encodeURIComponent(filterType)}`
    );
  };
  // preserving the original filter handler
  // const handleFilterClick = (filterType: string): void => {
  //   router.push(
  //     `/games?query=${encodeURIComponent(searchText)}&filter=${encodeURIComponent(filterType)}`
  //   );
  // };

  return (
    <section className={styles["hero-section"]}>
      <div className={styles["hero-container"]}>
        {/* Main title */}
        <h1 className={styles["hero-title"]}>Gaming for Everyone</h1>

        {/* Subtitle */}
        <p className={styles["hero-subtitle"]}>
          Discover games designed for accessibility. Find games that match your needs and preferences.
        </p>

        {/* Search card */}
        <div className={styles["search-card"]}>
          <div className={styles["search-wrapper"]}>
            <input
              type="text"
              placeholder="Search for accessible games..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
              className={styles["search-input"]}
            />
            <button className={styles["search-btn"]} onClick={handleSearch}>
              Search
            </button>
          </div>

          {/* Accessibility filter buttons */}
          <div className={styles["filter-buttons"]}>
            <button
              className={`${styles["filter-btn"]} ${styles["filter-btn-visual"]}`}
              onClick={() => handleFilterClick("Vision")}
            >
              <div className={styles["filter-icon"]}><EyeIcon color="var(--visual)" /></div>
              Visual
            </button>
            <button
              className={`${styles["filter-btn"]} ${styles["filter-btn-hearing"]}`}
              onClick={() => handleFilterClick("Hearing")}
            >
              <div className={styles["filter-icon"]}><EarIcon color="var(--hearing)" /></div>
              Hearing
            </button>
            <button
              className={`${styles["filter-btn"]} ${styles["filter-btn-mobility"]}`}
              onClick={() => handleFilterClick("Motor")}
            >
              <div className={styles["filter-icon"]}><HandIcon color="var(--mobility)" /></div>
              Mobility
            </button>
            <button
              className={`${styles["filter-btn"]} ${styles["filter-btn-cognitive"]}`}
              onClick={() => handleFilterClick("Cognitive")}
            >
              <div className={styles["filter-icon"]}><BrainIcon color="var(--cognitive)" /></div>
              Cognitive
            </button>
            <button
              className={`${styles["filter-btn"]} ${styles["filter-btn-speech"]}`}
              onClick={() => handleFilterClick("Speech")}
            >
              <div className={styles["filter-icon"]}><SpeechIcon color="var(--speech)" /></div>
              Speech
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
