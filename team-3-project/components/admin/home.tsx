"use client";
import Link from "next/link";
import { Gamepad2, Tags, FolderTree, FileWarning } from "lucide-react";
import styles from "../../styles/admin-home.module.css";
import { useRouter } from "next/navigation";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { useEffect } from "react";
import { Categories, GameOverview, Tag } from "@/app/lib/definitions";

interface data {
    games: GameOverview[];
    categories: Categories[];
    tag: Tag[];
    reports: number;
}

export default function AdminDashboard({games, categories, tag, reports}: data)  {
    const router = useRouter();
    const commands: any[] = [
        { command: ["View Games"], callback: () => router.push("/admin/games") },    
        { command: ["View Categories"], callback: () => router.push("/admin/categories") },    
        { command: ["View Tags"], callback: () => router.push("/admin/tags") },    
        { command: ["View Reports"], callback: () => router.push("/admin/reports") },    
    ]
    const { browserSupportsSpeechRecognition, transcript, listening} = useSpeechRecognition({ commands });
    useEffect(() => {
        if (browserSupportsSpeechRecognition) {
          SpeechRecognition.startListening({ continuous: true });
        }
      }, [browserSupportsSpeechRecognition]);
    
    
    const items = [
        { label: "View Games", href: "/admin/games", icon: <Gamepad2 />, count: games.length },
        { label: "View Categories", href: "/admin/categories", icon: <FolderTree />, count: categories.length },
        { label: "View Tags", href: "/admin/tags", icon: <Tags />, count: tag.length },
        { label: "View Reports", href: "/admin/reports", icon: <FileWarning />, count: reports }
    ];

    return (
        <div className={styles.wrapper}>
            <div className={styles.page}>
                <div className={styles.headerContainer} tabIndex={0}>
                    <h1 className={styles.title} aria-label={"Admin Dashboard."}>Admin Dashboard</h1>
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
