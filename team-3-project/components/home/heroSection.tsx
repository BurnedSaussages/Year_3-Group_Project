/**
 * @module components/heroSection
 * @name HeroSection
 * @description
 * The hero section for the homepage. 
 * Displays the main heading, subtitle, search input, and accessibility filter buttons.
 * Navigates users to the search page with query and filter parameters.
 */

"use client";

import React, { FC, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../../styles/home.module.css";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import HandIcon from "../icons/handIcon";
import BrainIcon from "../icons/brainIcon";
import EarIcon from "../icons/earIcon";
import EyeIcon from "../icons/eyeIcon";
import SpeachIcon from "../icons/speachIcon";

/**
 * HeroSection component.
 *
 * @returns {JSX.Element} The hero section for the homepage.
 *
 * @example
 * ```tsx
 * <HeroSection />
 * ```
 */
const HeroSection: FC = () => {
  const router = useRouter();
  const [searchText, setSearchText] = useState("");

  const commands: any[] = [
    { command: ["Visual"], callback: () => router.push(`/search?filter=Visual+Impairment`)},
    { command: ["Hearing"], callback: () => router.push(`/search?filter=Hearing+Impairment`)},
    { command: ["Mobility"], callback: () => router.push(`/search?filter=Mobility+Impairment`)},
    { command: ["Cognitive"], callback: () => router.push(`/search?filter=Cognitive+Impairment`)},
    { command: ["Speach"], callback: () => router.push(`/search?filter=Speach+Impairment`)}, // ironic

  ];
  const { browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });
  /**
   * Initializes continuous speech recognition when supported by the browser.
   * Automatically begins listening for navigation-related voice commands.
   */

  useEffect(() => {
    if (browserSupportsSpeechRecognition) {
      // Start continuous listening for voice commands
      SpeechRecognition.startListening({ continuous: true });
    }
  }, [browserSupportsSpeechRecognition]);

  const handleSearch = () => {
    router.push(`/search?query=${encodeURIComponent(searchText)}`);
  };

  const handleFilterClick = (filterType: string) => {
    router.push(
      `/search?query=${encodeURIComponent(searchText)}&filter=${encodeURIComponent(
        filterType
      )}`
    );
  };

  return (
    <section className={styles["hero-section"]}>
      <div className={styles["hero-container"]}>
        <h1 className={styles["hero-title"]}>Gaming for Everyone</h1>
        <p className={styles["hero-subtitle"]}>
          Discover games designed for accessibility. Find games that match your needs and preferences.
        </p>

        <div className={styles["search-card"]}>
          <div className={styles["search-wrapper"]}>
            <input
              type="text"
              placeholder="Search for accessible games..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              className={styles["search-input"]}
            />
            <button className={styles["search-btn"]} onClick={handleSearch}>
              Search
            </button>
          </div>
          <div className={styles["filter-buttons"]}>
            <button
              className={`${styles["filter-btn"]} ${styles["filter-btn-visual"]}`}
              onClick={() => handleFilterClick("Visual Impairment")}
            >
              <div className={styles["filter-icon"]}>
                <EyeIcon color="var(--visual)" />
              </div>
              Visual
            </button>
            <button
              className={`${styles["filter-btn"]} ${styles["filter-btn-hearing"]}`}
              onClick={() => handleFilterClick("Hearing Impairment")}
            >
              <div className={styles["filter-icon"]}>
                <EarIcon color="var(--hearing)" />
              </div>
              Hearing
            </button>
            <button
              className={`${styles["filter-btn"]} ${styles["filter-btn-mobility"]}`}
              onClick={() => handleFilterClick("Mobility Impairment")}
            >
              <div className={styles["filter-icon"]}>
                <HandIcon color="var(--mobility)" />
              </div>
              Mobility
            </button>
            <button
              className={`${styles["filter-btn"]} ${styles["filter-btn-cognitive"]}`}
              onClick={() => handleFilterClick("Cognitive Impairment")}
            >
              <div className={styles["filter-icon"]}>
                <BrainIcon color="var(--cognitive)" />
              </div>
              Cognitive
            </button>
          
            <button
              className={`${styles["filter-btn"]} ${styles["filter-btn-speach"]}`}
              onClick={() => handleFilterClick("Speach Impairment")}
            >
              <div className={styles["filter-icon"]}>
                <SpeachIcon color="var(--speach)" />
              </div>
              Speach
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
