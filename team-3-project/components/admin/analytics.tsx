"use client";

import { useState, useMemo } from "react";
import { GameOverview, GameReports, Review, User } from "@/app/lib/definitions";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { ArrowLeft, ArrowRight } from "lucide-react";
import styles from '@/styles/admin-analytics.module.css';

interface AnalyticsChartsProps {
  games: GameOverview[];
  users: User[];
  gameReports: GameReports[];
  reviews: Review[];
}

type ViewType = "mostLikedGames" | "mostReportedGames" | "mostReportedUsers";

export default function AnalyticsCharts({ games, users, gameReports, reviews }: AnalyticsChartsProps) {
  const [view, setView] = useState<ViewType>("mostLikedGames");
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
  };

  const handleNext = () => {
    const currentIndex = views.indexOf(view);
    const nextIndex = (currentIndex + 1) % views.length;
    setView(views[nextIndex]);
  };

  const mostLikedGames = useMemo(() => {
    return [...games]
      .sort((a, b) => {
        const likesA = reviews.filter(r => r.game_id === a.game_id).reduce((sum, r) => sum + r.likes, 0);
        const likesB = reviews.filter(r => r.game_id === b.game_id).reduce((sum, r) => sum + r.likes, 0);
        return likesB - likesA;
      })
      .slice(0, 10)
      .map(game => ({
        label: game.title,
        value: reviews.filter(r => r.game_id === game.game_id).reduce((sum, r) => sum + r.likes, 0)
      }));
  }, [games, reviews]);

  const mostReportedGames = useMemo(() => {
    const reportCounts: { [id: number]: number } = {};
    gameReports.forEach(r => reportCounts[r.game_id] = (reportCounts[r.game_id] || 0) + 1);
    return Object.entries(reportCounts)
      .map(([id, count]) => {
        const game = games.find(g => g.game_id === Number(id));
        return { label: game?.title || "Unknown", value: count };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [gameReports, games]);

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
    if (view === "mostReportedGames") return mostReportedGames;
    if (view === "mostReportedUsers") return mostReportedUsers;
    return [];
  }, [view, mostLikedGames, mostReportedGames, mostReportedUsers]);

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <button onClick={handlePrev} className={styles.arrowButton}>
          <ArrowLeft className="w-5 h-5 text-white"/>
        </button>
        <h2 className={styles.title}>{viewLabels[view]}</h2>
        <button onClick={handleNext} className={styles.arrowButton}>
          <ArrowRight className="w-5 h-5 text-white"/>
        </button>
      </div>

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
            itemStyle={{ color: "var(--text-primary)", fontSize: 14 
            }}
          />
          
          <Bar dataKey="value" fill="url(#barGradient)" radius={[6, 6, 0, 0]} fillOpacity={1}/>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
