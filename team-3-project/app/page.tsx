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
 * HomePage component as a Server Component.
 * Fetches game data from the database and filters by accessibility type.
 */
export default async function HomePage(props: Props): Promise<JSX.Element> {
  // Fetch games from the database
  const gameData: Game[] = await getGameDetails();
  
  const visualGames = gameData.filter((g) =>
    g.access_type.includes("Visual")
  );
  const hearingGames = gameData.filter((g) =>
    g.access_type.includes("Hearing")
  );
  const mobilityGames = gameData.filter((g) =>
    g.access_type.includes("Mobility")
  );
  const cognitiveGames = gameData.filter((g) =>
    g.access_type.includes("Cognitive")
  );
  const speechGames = gameData.filter((g) =>
    g.access_type.includes("Speech")
  );
  


  

  return (
    <div className={styles.app}>
      <main>
        {/* Hero section */}
        <HeroSection />

        {/* Main game categories section */}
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
            icon={<SpeechIcon color="var(--speech)" />}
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
