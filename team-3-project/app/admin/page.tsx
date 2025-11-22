import Link from "next/link";
import {
  Gamepad2,
  Tags,
  FolderTree,
  FileWarning
} from "lucide-react";
import styles from "../../styles/admin-home.module.css";
import { getGameDetails } from "../lib/scripts/home";
import { getCategories, getGameReports, getReplyReports, getReviewReports, getTags } from "../lib/data";

export default async function AdminDashboard() {
    const [gameReports, reviewReports, replyReports, gameDetails, categories, tags] = await Promise.all([
        getGameReports(),
        getReviewReports(),
        getReplyReports(),
        getGameDetails(),
        getCategories(),
        getTags(),
      ]);
      
    const num = gameReports.length + reviewReports.length + replyReports.length;
    
    const items = [
        { label: "View Games", href: "/admin/games", icon: <Gamepad2 />, count: gameDetails.length },
        { label: "View Categories", href: "/admin/categories", icon: <FolderTree />, count: categories.length },
        { label: "View Tags", href: "/admin/tags", icon: <Tags />, count: tags.length },
        { label: "View Reports", href: "/admin/reports", icon: <FileWarning />, count: num }
    ];

    return (
        <div className={styles.wrapper}>
            <div className={styles.page}>
                <div className={styles.headerContainer}>
                <h1 className={styles.title}>Admin Dashboard</h1>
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
