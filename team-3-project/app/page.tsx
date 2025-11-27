import HeroSection from "../components/home/heroSection";
import GameSection from "../components/home/gameSection";
import EyeIcon from "../components/icons/eyeIcon";
import EarIcon from "../components/icons/earIcon";
import HandIcon from "../components/icons/handIcon";
import BrainIcon from "../components/icons/brainIcon";
import SpeechIcon from "../components/icons/speechIcon";
import styles from "../styles/home.module.css";
import { Game, getGameDetails } from "./lib/scripts/home"; // import your DB function
import { JSX } from "react";

/**
 * Props for the HomePage component.
 */
interface Props {}

/**
 * Selects only unique games 
 */
function uniqueGames(games: Game[]): Game[] {
  const seen = new Set<number>();
  return games.filter((g) => {
    if (seen.has(g.id)) return false;
    seen.add(g.id);
    return true;
  });
}

/**
 * Limits games per field to 6
 */
function limitGames(games: Game[], max = 6): Game[] {
  return games.slice(0, max);
}

/**
 * HomePage component as a Server Component.
 * Fetches game data from the database and filters by accessibility type.
 */
export default async function HomePage(props: Props): Promise<JSX.Element> {
  // Fetch games from the database
  const gameData: Game[] = await getGameDetails();

  const visualGames = limitGames(uniqueGames(gameData.filter((g) => g.vision_accessible)));
  const hearingGames = limitGames(uniqueGames(gameData.filter((g) => g.hearing_accessible)));
  const mobilityGames = limitGames(uniqueGames(gameData.filter((g) => g.motor_accessible)));
  const cognitiveGames = limitGames(uniqueGames(gameData.filter((g) => g.cognitive_accessible)));
  const speechGames = limitGames(uniqueGames(gameData.filter((g) => g.speech_accessible)));

  return (
    <div className={styles.app}>
      <head>
        <title>Access play</title>
      </head>
      <main>
        {/* Hero section */}
        <HeroSection />

        {/* Main game categories section */}
        <div className={styles["main-content"]}>
          <GameSection
            icon={<EyeIcon color="var(--visual-text)" />}
            iconBg="icon-bg-visual"
            title="Visual Accessibility Games"
            viewAllColor="view-all-visual"
            type="Visual Impairment"
            games={visualGames}
          />
          <GameSection
            icon={<EarIcon color="var(--hearing-text)" />}
            iconBg="icon-bg-hearing"
            title="Hearing Accessibility Games"
            viewAllColor="view-all-hearing"
            type="Hearing Impairment"
            games={hearingGames}
          />
          <GameSection
            icon={<HandIcon color="var(--mobility-text)" />}
            iconBg="icon-bg-mobility"
            title="Mobility Accessibility Games"
            viewAllColor="view-all-mobility"
            type="Mobility Impairment"
            games={mobilityGames}
          />
          <GameSection
            icon={<BrainIcon color="var(--cognitive-text)" />}
            iconBg="icon-bg-cognitive"
            title="Cognitive Accessibility Games"
            viewAllColor="view-all-cognitive"
            type="Cognitive Impairment"
            games={cognitiveGames}
          />
          <GameSection
            icon={<SpeechIcon color="var(--speech-text)" />}
            iconBg="icon-bg-speech"
            title="Speech Accessibility Games"
            viewAllColor="view-all-speech"
            type="Speech Impairment"
            games={speechGames}
          />
        </div>
      </main>
    </div>
  );
}
