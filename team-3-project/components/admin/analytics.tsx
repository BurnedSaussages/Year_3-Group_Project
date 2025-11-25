"use client";

import { useState, useMemo } from "react";
import { GameOverview, GameReports, Review, User } from "@/app/lib/definitions";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { ArrowLeft, ArrowRight } from "lucide-react";
import styles from '@/styles/admin-analytics.module.css';
import EyeIcon from "../icons/eyeIcon";
import EarIcon from "../icons/earIcon";
import HandIcon from "../icons/handIcon";
import BrainIcon from "../icons/brainIcon";
import SpeechIcon from "../icons/speechIcon";
import { useRouter } from "next/navigation";

interface AnalyticsChartsProps {
  games: GameOverview[];
  users: User[];
  gameReports: GameReports[];
  reviews: Review[];
}

type ViewType = "mostLikedGames" | "mostReportedGames" | "mostReportedUsers";

// NEW — accessibility type
type AccessibilityFilter =
  | "Visual"
  | "Hearing"
  | "Mobility"
  | "Cognitive"
  | "Speech"
  | null;

export default function AnalyticsCharts({ games, users, gameReports, reviews }: AnalyticsChartsProps) {
  const [view, setView] = useState<ViewType>("mostLikedGames");
  const router = useRouter();
  const [filter, setFilter] = useState<AccessibilityFilter>(null);

  const views: ViewType[] = ["mostLikedGames", "mostReportedGames", "mostReportedUsers"];
  const viewLabels: Record<ViewType, string> = {
    mostLikedGames: "Most Liked Games",
    mostReportedGames: "Most Reported Games",
    mostReportedUsers: "Most Reported Users"
  };

  const handlePrev = () => {
    const currentIndex = views.indexOf(view);
    const prevIndex = (currentIndex - 1 + views.length) % views.length;
    setView(views[prevIndex]);
    setFilter(null); // NEW reset filter
  };

  const handleNext = () => {
    const currentIndex = views.indexOf(view);
    const nextIndex = (currentIndex + 1) % views.length;
    setView(views[nextIndex]);
    setFilter(null); // NEW reset filter
  };

  // NEW — accessibility filter function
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
  
  // --- MOST LIKED GAMES ---
  const mostLikedGames = useMemo(() => {
    return [...games]
      .filter(filterByAccessibility) // NEW
      .sort((a, b) => {
        const likesA = reviews.filter(r => r.game_id === a.game_id).reduce((sum, r) => sum + r.likes, 0);
        const likesB = reviews.filter(r => r.game_id === b.game_id).reduce((sum, r) => sum + r.likes, 0);
        return likesB - likesA;
      })
      .slice(0, 10)
      .map(game => ({
        label: game.title,
        value: reviews.filter(r => r.game_id === game.game_id).reduce((sum, r) => sum + r.likes, 0),
        id: game.game_id,  
      }));
  }, [games, reviews, filter]);

  // --- MOST REPORTED GAMES ---
  const mostReportedGames = useMemo(() => {
    const reportCounts: { [id: number]: number } = {};
    gameReports.forEach(r => {
      reportCounts[r.game_id] = (reportCounts[r.game_id] || 0) + 1;
    });

    return Object.entries(reportCounts)
      .map(([id, count]) => {
        const game = games.find(g => g.game_id === Number(id));
        if (!game || !filterByAccessibility(game)) return null; // NEW FILTER
        return { label: game.title, value: count, id: game.game_id };
      })
      .filter(Boolean)
      .sort((a, b) => (b!.value - a!.value))
      .slice(0, 10);
  }, [gameReports, games, filter]);

  // --- MOST REPORTED USERS ---
  const mostReportedUsers = useMemo(() => {
    const userCounts: { [id: number]: number } = {};
    gameReports.forEach(r => userCounts[r.user_id] = (userCounts[r.user_id] || 0) + 1);

    return Object.entries(userCounts)
      .map(([id, count]) => {
        const user = users.find(u => u.user_id === Number(id));
        return { label: user?.username || "Unknown", value: count };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [gameReports, users]);

  const chartData = useMemo(() => {
    if (view === "mostLikedGames") return mostLikedGames;
    if (view === "mostReportedGames") return mostReportedGames as any;
    if (view === "mostReportedUsers") return mostReportedUsers;
    return [];
  }, [view, mostLikedGames, mostReportedGames, mostReportedUsers]);

  // NEW — Button handler
  const handleFilterClick = (type: AccessibilityFilter) => {
    setFilter(prev => (prev === type ? null : type));
  };

  return (
    <div className={styles.card}>

      {/* HEADER WITH ARROWS */}
      <div className={styles.header}>
        <button onClick={handlePrev} className={styles.arrowButton}>
          <ArrowLeft className="w-5 h-5 text-white"/>
        </button>
        <h2 className={styles.title}>{viewLabels[view]}</h2>
        <button onClick={handleNext} className={styles.arrowButton}>
          <ArrowRight className="w-5 h-5 text-white"/>
        </button>
      </div>

      {/* NEW — FILTER BUTTONS (ONLY FOR GAME VIEWS) */}
      {(view === "mostLikedGames" || view === "mostReportedGames") && (
        <div className={styles["filter-buttons"]}>

          <button
            className={`${styles["filter-btn"]} ${styles["filter-btn-visual"]} ${filter === "Visual" ? styles.active : ""}`}
            onClick={() => handleFilterClick("Visual")}
          >
            <div className={styles["filter-icon"]}><EyeIcon color="var(--visual-text)"/></div>
            Visual
          </button>

          <button
            className={`${styles["filter-btn"]} ${styles["filter-btn-hearing"]} ${filter === "Hearing" ? styles.active : ""}`}
            onClick={() => handleFilterClick("Hearing")}
          >
            <div className={styles["filter-icon"]}><EarIcon color="var(--hearing-text)"/></div>
            Hearing
          </button>

          <button
            className={`${styles["filter-btn"]} ${styles["filter-btn-mobility"]} ${filter === "Mobility" ? styles.active : ""}`}
            onClick={() => handleFilterClick("Mobility")}
          >
            <div className={styles["filter-icon"]}><HandIcon color="var(--mobility-text)"/></div>
            Mobility
          </button>

          <button
            className={`${styles["filter-btn"]} ${styles["filter-btn-cognitive"]} ${filter === "Cognitive" ? styles.active : ""}`}
            onClick={() => handleFilterClick("Cognitive")}
          >
            <div className={styles["filter-icon"]}><BrainIcon color="var(--cognitive-text)"/></div>
            Cognitive
          </button>

          <button
            className={`${styles["filter-btn"]} ${styles["filter-btn-speech"]} ${filter === "Speech" ? styles.active : ""}`}
            onClick={() => handleFilterClick("Speech")}
          >
            <div className={styles["filter-icon"]}><SpeechIcon color="var(--speech-text)"/></div>
            Speech
          </button>

        </div>
      )}

      {/* CHART */}
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--purple-light)" stopOpacity={0.8}/>
              <stop offset="100%" stopColor="var(--blue-light)" stopOpacity={0.8}/>
            </linearGradient>
          </defs>
          <XAxis dataKey="label" tick={{ fontSize: 14, fill: "var(--text-secondary)" }} interval={0} angle={-20} textAnchor="end"/>
          <YAxis tick={{ fontSize: 14, fill: "var(--text-secondary)" }}/>
          <Tooltip 
            cursor={false}
            contentStyle={{ backgroundColor: "var(--background)", boxShadow: "none", borderRadius: 8, padding: "8px 12px" }}
            labelStyle={{ color: "var(--text-secondary)", fontSize: 14 }}
            itemStyle={{ color: "var(--text-primary)", fontSize: 14 }}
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
  );
}
