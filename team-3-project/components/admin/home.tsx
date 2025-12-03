"use client";

import Link from "next/link";
import { Gamepad2, Tags, FolderTree, FileWarning, BarChart } from "lucide-react";
import styles from "../../styles/admin-home.module.css";
import { useRouter } from "next/navigation";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { JSX, useEffect } from "react";
import { Categories, GameOverview, Tag } from "@/app/lib/definitions";

/**
 * Props for AdminDashboard component.
 * @property {GameOverview[]} games - Array of all games to display count.
 * @property {Categories[]} categories - Array of all categories to display count.
 * @property {Tag[]} tag - Array of all tags to display count.
 * @property {number} reports - Total number of reports.
 */
interface AdminDashboardProps {
  games: GameOverview[];
  categories: Categories[];
  tag: Tag[];
  reports: number;
}

/**
 * AdminDashboard component displays the admin homepage
 * with quick access to games, categories, tags, and reports.
 * It also supports voice commands using `react-speech-recognition`.
 *
 * @param {AdminDashboardProps} props - Component props.
 * @returns JSX.Element - Rendered admin dashboard.
 */
export default function AdminDashboard({ games, categories, tag, reports }: AdminDashboardProps): JSX.Element {
  const router = useRouter();

  /**
   * Voice commands configuration for navigation.
   * Each command maps to a route in the admin panel.
   */
  const commands: { command: string[]; callback: () => void }[] = [
    { command: ["View Games"], callback: () => router.push("/admin/games") },
    { command: ["View Categories"], callback: () => router.push("/admin/categories") },
    { command: ["View Tags"], callback: () => router.push("/admin/tags") },
    { command: ["View Reports"], callback: () => router.push("/admin/reports") },
    { command: ["View Analytics"], callback: () => router.push("/admin/analytics") },
  ];

  const { browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });

  // Automatically start listening for voice commands if supported
  useEffect(() => {
    if (browserSupportsSpeechRecognition) {
      SpeechRecognition.startListening({ continuous: true });
    }
  }, [browserSupportsSpeechRecognition]);

  /**
   * Dashboard items to display in the grid.
   * Each item contains an icon, label, count, and navigation link.
   */
  const items = [
    { label: "View Games", href: "/admin/games", icon: <Gamepad2 />, count: games.length },
    { label: "View Categories", href: "/admin/categories", icon: <FolderTree />, count: categories.length },
    { label: "View Tags", href: "/admin/tags", icon: <Tags />, count: tag.length },
    { label: "View Reports", href: "/admin/reports", icon: <FileWarning />, count: reports },
    { label: "View Analytics", href: "/admin/analytics", icon: <BarChart />, count: "—" },
  ];

  return (
    <div className={styles.wrapper}>
      <div className={styles.page}>
        <div className={styles.headerContainer} tabIndex={0}>
          <h1 className={styles.title} aria-label={"Admin Dashboard."}>
            Admin Dashboard
          </h1>
          <p className={styles.subtitle}>
            Manage games, categories, tags, and user reports efficiently.
          </p>
        </div>

        <div className={styles.grid}>
          {items.map((item) => (
            <Link key={item.href} href={item.href} className={styles.card}>
              <div className={styles.iconWrapper}>{item.icon}</div>
              <div className={styles.label}>{item.label}</div>
              <div className={styles.label}>{item.count}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
