/**
 * @module app/page
 * @name HomePage
 * @description
 * The main landing page of Access Play.
 * 
 * Displays hero section and categorized accessibility games.
 * Prepares for future database integration while using static game data for now.
 */

import HeroSection from "../components/home/heroSection";
import GameSection from "../components/home/gameSection";
import EyeIcon from "../components/icons/eyeIcon";
import EarIcon from "../components/icons/earIcon";
import HandIcon from "../components/icons/handIcon";
import BrainIcon from "../components/icons/brainIcon";
import SpeachIcon from "../components/icons/speachIcon";
import styles from "../styles/home.module.css";
import { JSX } from "react";
import { Game, gameData } from "@/data/random stuff";

/**
 * Props for the HomePage component.
 */
interface Props {}

/**
 * HomePage component.
 *
 * Renders the main landing page with:
 * - Hero section
 * - Categorized accessibility games (Visual, Hearing, Mobility, Cognitive, Speach)
 *
 * Filters static game data for each accessibility category.
 *
 * @example
 * ```tsx
 * <HomePage />
 * ```
 *
 * @param {Props} props - Component props (currently none)
 * @returns {JSX.Element} The Home page content.
 */
export default function HomePage(props: Props): JSX.Element {

  /**
   * Filtered games by accessibility type.
   */
  const visualGames: Game[] = gameData.filter((g) =>
    g.supportType?.includes("Visual Impairment")
  );
  const hearingGames: Game[] = gameData.filter((g) =>
    g.supportType?.includes("Hearing Impairment")
  );
  const mobilityGames: Game[] = gameData.filter((g) =>
    g.supportType?.includes("Mobility Impairment")
  );
  const cognitiveGames: Game[] = gameData.filter((g) =>
    g.supportType?.includes("Cognitive Impairment")
  );
  const speachGames: Game[] = gameData.filter((g) =>
    g.supportType?.includes("Speach Impairment")
  );

  return (
    <div className={styles.app}>
      <main>
        {/* Hero section with main landing content */}
        <HeroSection />

        {/* Main game categories section */}
        <div className={styles["main-content"]}>
          {/* Visual Accessibility Games */}
          <GameSection
            icon={<EyeIcon color="var(--visual)" />}
            iconBg="icon-bg-visual"
            title="Visual Accessibility Games"
            viewAllColor="view-all-visual"
            type="Visual Impairment"
            games={visualGames}
          />

          {/* Hearing Accessibility Games */}
          <GameSection
            icon={<EarIcon color="var(--hearing)" />}
            iconBg="icon-bg-hearing"
            title="Hearing Accessibility Games"
            viewAllColor="view-all-hearing"
            type="Hearing Impairment"
            games={hearingGames}
          />

          {/* Mobility Accessibility Games */}
          <GameSection
            icon={<HandIcon color="var(--mobility)" />}
            iconBg="icon-bg-mobility"
            title="Mobility Accessibility Games"
            viewAllColor="view-all-mobility"
            type="Mobility Impairment"
            games={mobilityGames}
          />

          {/* Cognitive Accessibility Games */}
          <GameSection
            icon={<BrainIcon color="var(--cognitive)" />}
            iconBg="icon-bg-cognitive"
            title="Cognitive Accessibility Games"
            viewAllColor="view-all-cognitive"
            type="Cognitive Impairment"
            games={cognitiveGames}
          />

          {/* Speach Accessibility Games */}
          <GameSection
            icon={<SpeachIcon color="var(--speach)" />}
            iconBg="icon-bg-speach"
            title="Speach Accessibility Games"
            viewAllColor="view-all-speach"
            type="Speach Impairment"
            games={speachGames}
          />
        </div>
      </main>
    </div>
  );
}
