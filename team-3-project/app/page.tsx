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

interface Props {}

/**
 * HomePage component.
 *
 * Renders the main landing page with categorized accessibility games.
 *
 * @example
 * ```tsx
 * <HomePage />
 * ```
 *
 * @returns {JSX.Element} The Home page content.
 */

export default function HomePage(props: Props): JSX.Element {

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
        <HeroSection />

        <div className={styles["main-content"]}>
          <GameSection
            icon={<EyeIcon color="var(--visual)" />}
            iconBg="icon-bg-visual"
            title="Visual Accessibility Games"
            viewAllColor="view-all-visual"
            type="Visual Impairment"
            games={visualGames}
          />
          <GameSection
            icon={<EarIcon color="var(--hearing)" />}
            iconBg="icon-bg-hearing"
            title="Hearing Accessibility Games"
            viewAllColor="view-all-hearing"
            type="Hearing Impairment"
            games={hearingGames}
          />
          <GameSection
            icon={<HandIcon color="var(--mobility)" />}
            iconBg="icon-bg-mobility"
            title="Mobility Accessibility Games"
            viewAllColor="view-all-mobility"
            type="Mobility Impairment"
            games={mobilityGames}
          />
          <GameSection
            icon={<BrainIcon color="var(--cognitive)" />}
            iconBg="icon-bg-cognitive"
            title="Cognitive Accessibility Games"
            viewAllColor="view-all-cognitive"
            type="Cognitive Impairment"
            games={cognitiveGames}
          />
          <GameSection
            icon={<SpeachIcon color="var(--speach)" />}
            iconBg="icon-bg-speach"
            title="speach Accessibility Games"
            viewAllColor="view-all-speach"
            type="Speach Impairment"
            games={speachGames}
          />
        </div>
      </main>
    </div>
  );
}
