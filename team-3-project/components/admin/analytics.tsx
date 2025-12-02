"use client";

import { useState, useMemo, useEffect } from "react";
import { GameOverview, GameReports, Review, User } from "@/app/lib/definitions";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { ArrowLeft, ArrowRight } from "lucide-react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import styles from '@/styles/admin-analytics.module.css';
import EyeIcon from "../icons/eyeIcon";
import EarIcon from "../icons/earIcon";
import HandIcon from "../icons/handIcon";
import BrainIcon from "../icons/brainIcon";
import SpeechIcon from "../icons/speechIcon";
import { useRouter } from "next/navigation";

/**
 * Props for the AnalyticsCharts component.
 *
 * @property games - All games available in the system.
 * @property users - All registered users.
 * @property gameReports - Reports submitted about games.
 * @property reviews - All game reviews used to calculate likes.
 */
interface AnalyticsChartsProps {
  games: GameOverview[];
  users: User[];
  gameReports: GameReports[];
  reviews: Review[];
}

type ViewType = "mostLikedGames" | "mostReportedGames" | "mostReportedUsers";

type AccessibilityFilter =
  | "Visual"
  | "Hearing"
  | "Mobility"
  | "Cognitive"
  | "Speech"
  | null;

/**
 * Displays analytics charts for the admin dashboard, including:
 * - Most liked games
 * - Most reported games
 * - Most reported users
 *
 * Supports accessibility filters, mobile layout adjustments,
 * keyboard controls, and voice commands for navigation.
 *
 * @param props - AnalyticsChartsProps containing games, users, reports, and reviews.
 * @returns A responsive and interactive chart UI.
 */
export default function AnalyticsCharts({ games, users, gameReports, reviews }: AnalyticsChartsProps) {
  const [view, setView] = useState<ViewType>("mostLikedGames");
  const router = useRouter();
  const [filter, setFilter] = useState<AccessibilityFilter>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 600);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);
  useEffect(() => {
    document.title = 'Analytics';
  }, []);
  const views: ViewType[] = ["mostLikedGames", "mostReportedGames", "mostReportedUsers"];
  const viewLabels: Record<ViewType, string> = {
    mostLikedGames: "Most Liked Games",
    mostReportedGames: "Most Reported Games",
    mostReportedUsers: "Most Reported Users"
  };
  const [voiceNarration, setVoiceNarration] = useState("");
  const commands = [
    { command: ["show visual", "visual"], callback: () => setFilter("Visual") },
    { command: ["show hearing", "hearing"], callback: () => setFilter("Hearing") },
    { command: ["show mobility", "mobility"], callback: () => setFilter("Mobility") },
    { command: ["show cognitive", "cognitive"], callback: () => setFilter("Cognitive") },
    { command: ["show speech", "speech"], callback: () => setFilter("Speech") },
    { command: ["clear filters", "clear", "all", "none"], callback: () => setFilter(null) },
    { command: ["most liked games"], callback: () => { setView("mostLikedGames"); speakCurrentView("mostLikedGames"); } },
    { command: ["most reported games"], callback: () => { setView("mostReportedGames"); speakCurrentView("mostReportedGames"); } },
    { command: ["most reported users"], callback: () => { setView("mostReportedUsers"); speakCurrentView("mostReportedUsers"); } },
    { command: ["next"], callback: () => { 
        const nextIndex = (views.indexOf(view) + 1) % views.length; 
        setView(views[nextIndex]); 
        speakCurrentView(views[nextIndex]);
    }},
    { command: ["previous"], callback: () => { 
        const prevIndex = (views.indexOf(view) - 1 + views.length) % views.length; 
        setView(views[prevIndex]); 
        speakCurrentView(views[prevIndex]);
    }}
  ];
  const { browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });
  useEffect(() => {
    if (browserSupportsSpeechRecognition) {
      SpeechRecognition.startListening({ continuous: true });
    }
  }, [browserSupportsSpeechRecognition]);

  const speakCurrentView = (currentView: ViewType) => {
    const utterance = new SpeechSynthesisUtterance(viewLabels[currentView]);
    window.speechSynthesis.speak(utterance);
    setVoiceNarration(viewLabels[currentView]);
  };


  const handlePrev = () => {
    const currentIndex = views.indexOf(view);
    const prevIndex = (currentIndex - 1 + views.length) % views.length;
    setView(views[prevIndex]);
    setFilter(null);
    speakCurrentView(views[prevIndex]);
  };

  const handleNext = () => {
    const currentIndex = views.indexOf(view);
    const nextIndex = (currentIndex + 1) % views.length;
    setView(views[nextIndex]);
    setFilter(null);
    speakCurrentView(views[nextIndex]);
  };

  const filterByAccessibility = (game: GameOverview): boolean => {
    if (!filter) return true;
    switch (filter) {
      case "Visual": return game.vision_accessible;
      case "Hearing": return game.hearing_accessible;
      case "Mobility": return game.motor_accessible;
      case "Cognitive": return game.cognitive_accessible;
      case "Speech": return game.speech_accessible;
      default: return true;
    }
  };
  
  const mostLikedGames = useMemo(() => {
    return [...games]
      .filter(filterByAccessibility)
      .sort((a, b) => {
        const likesA = reviews.filter(r => r.game_id === a.game_id).reduce((sum, r) => sum + r.likes, 0);
        const likesB = reviews.filter(r => r.game_id === b.game_id).reduce((sum, r) => sum + r.likes, 0);
        return likesB - likesA;
      })
      .slice(0, isMobile ? 5 : 10)
      .map(game => ({
        label: game.title,
        value: reviews.filter(r => r.game_id === game.game_id).reduce((sum, r) => sum + r.likes, 0),
        id: game.game_id,  
      }));
  }, [games, reviews, filter]);

  const mostReportedGames = useMemo(() => {
    const reportCounts: { [id: number]: number } = {};
    gameReports.forEach(r => {
      reportCounts[r.game_id] = (reportCounts[r.game_id] || 0) + 1;
    });

    return Object.entries(reportCounts)
      .map(([id, count]) => {
        const game = games.find(g => g.game_id === Number(id));
        if (!game || !filterByAccessibility(game)) return null;
        return { label: game.title, value: count, id: game.game_id };
      })
      .filter(Boolean)
      .sort((a, b) => (b!.value - a!.value))
      .slice(0, isMobile ? 5 : 10);
  }, [gameReports, games, filter]);

  const mostReportedUsers = useMemo(() => {
    const userCounts: { [id: number]: number } = {};
    gameReports.forEach(r => userCounts[r.user_id] = (userCounts[r.user_id] || 0) + 1);

    return Object.entries(userCounts)
      .map(([id, count]) => {
        const user = users.find(u => u.user_id === Number(id));
        return { label: user?.username || "Unknown", value: count };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, isMobile ? 5 : 10);
  }, [gameReports, users]);

  const chartData = useMemo(() => {
    if (view === "mostLikedGames") return mostLikedGames;
    if (view === "mostReportedGames") return mostReportedGames as any;
    if (view === "mostReportedUsers") return mostReportedUsers;
    return [];
  }, [view, mostLikedGames, mostReportedGames, mostReportedUsers]);

  const handleFilterClick = (type: AccessibilityFilter) => {
    setFilter(prev => (prev === type ? null : type));
  };
  const chartAriaLabel = useMemo(() => {
    if (!chartData.length) return "";
  
    let prefix = "";
    if (view === "mostLikedGames") prefix = "Most Liked Games, in order: ";
    else if (view === "mostReportedGames") prefix = "Most Reported Games, in order: ";
    else if (view === "mostReportedUsers") prefix = "Most Reported Users, in order: ";
  
    const items = chartData
      .map((item: { label: any; value: any; }) => {
        if (view === "mostReportedUsers") return `${item.label}, ${item.value} reports`;
        if (view === "mostLikedGames") return `${item.label}, ${item.value} likes`;
        if (view === "mostReportedGames") return `${item.label}, ${item.value} reports`;
        return item.label;
      })
      .join("; ");
  
    return prefix + items;
  }, [chartData, view]);
  const estimatedLabelLength = Math.max(...chartData.map((d: { label: string | any[]; }) => d.label.length));
  const margin = {
    top: 20,
    left: Math.min(60, estimatedLabelLength * 2),
    right: Math.min(80, estimatedLabelLength * 2.5),
    bottom: Math.min(110, estimatedLabelLength * 3)
  };  
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <button aria-label="Previous chart view" onClick={handlePrev} className={styles.arrowButton}>
          <ArrowLeft className="w-5 h-5 text-white"/>
        </button>
        <h2 tabIndex={0} className={styles.title}>{viewLabels[view]}</h2>
        <button aria-label="Next chart view" onClick={handleNext} className={styles.arrowButton}>
          <ArrowRight className="w-5 h-5 text-white"/>
        </button>
      </div>

      {(view === "mostLikedGames" || view === "mostReportedGames") && (
        <div className={styles["filter-buttons"]}>
          <button
            className={`${styles["filter-btn"]} ${styles["filter-btn-visual"]} ${filter === "Visual" ? styles.active : ""}`}
            onClick={() => handleFilterClick("Visual")}>
            <div className={styles["filter-icon"]}><EyeIcon color="var(--visual-text)"/></div>
            Visual
          </button>
          <button
            className={`${styles["filter-btn"]} ${styles["filter-btn-hearing"]} ${filter === "Hearing" ? styles.active : ""}`}
            onClick={() => handleFilterClick("Hearing")}>
            <div className={styles["filter-icon"]}><EarIcon color="var(--hearing-text)"/></div>
            Hearing
          </button>
          <button
            className={`${styles["filter-btn"]} ${styles["filter-btn-mobility"]} ${filter === "Mobility" ? styles.active : ""}`}
            onClick={() => handleFilterClick("Mobility")}>
            <div className={styles["filter-icon"]}><HandIcon color="var(--mobility-text)"/></div>
            Mobility
          </button>
          <button
            className={`${styles["filter-btn"]} ${styles["filter-btn-cognitive"]} ${filter === "Cognitive" ? styles.active : ""}`}
            onClick={() => handleFilterClick("Cognitive")}>
            <div className={styles["filter-icon"]}><BrainIcon color="var(--cognitive-text)"/></div>
            Cognitive
          </button>
          <button
            className={`${styles["filter-btn"]} ${styles["filter-btn-speech"]} ${filter === "Speech" ? styles.active : ""}`}
            onClick={() => handleFilterClick("Speech")}>
            <div className={styles["filter-icon"]}><SpeechIcon color="var(--speech-text)"/></div>
            Speech
          </button>
        </div>
      )}
      <div tabIndex={0} aria-label={chartAriaLabel} style={{ paddingBottom: "40px" }}>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={chartData}
            margin={margin}
            tabIndex={-1}
          >
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--logo-right)" stopOpacity={0.8}/>
                <stop offset="100%" stopColor="var(--logo-left)" stopOpacity={0.8}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="label" tick={{ fontSize: "var(--font-size-text)", fill: "var(--text-secondary)" }} interval={0} angle={-20} textAnchor="end"/>
            <YAxis tick={{ fontSize: "var(--font-size-text)", fill: "var(--text-secondary)" }}/>
            <Tooltip  
              cursor={false}
              contentStyle={{ backgroundColor: "var(--background)", boxShadow: "none", borderRadius: 8, padding: "8px 12px", fontSize: "var(--font-size-text)" }}
              labelStyle={{ color: "var(--text-secondary)", fontSize: "var(--font-size-text)" }}
              itemStyle={{ color: "var(--text-primary)", fontSize: "var(--font-size-text)" }}
            />  
            <Bar 
              dataKey="value"
              fill="url(#barGradient)"
              radius={[6, 6, 0, 0]}
              onClick={(data) => {
                  if (view !== "mostReportedUsers") {
                  router.push(`/admin/games/${data.id}`);
                  }
              }}
              cursor="pointer"
            />
          </BarChart>
        </ResponsiveContainer>
        </div>
      <div aria-live="polite" className="sr-only">{chartAriaLabel}</div>
    </div>
  );
}
