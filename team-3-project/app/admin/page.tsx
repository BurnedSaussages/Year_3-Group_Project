import Link from "next/link";
import styles from "../../styles/admin-home.module.css";
import { getCategories, getGameOverviews, getGameReports, getReplyReports, getReviewReports, getTags } from "../lib/data";
import AdminDashboard from "@/components/admin/home";

export default async function AdminHome() {

    const [gameReports, reviewReports, replyReports, games, categories, tags] = await Promise.all([
        getGameReports(),
        getReviewReports(),
        getReplyReports(),
        getGameOverviews(),
        getCategories(),
        getTags(),
      ]);
      
    const replies = gameReports.length + reviewReports.length + replyReports.length;
    return (
        <AdminDashboard games={games} categories={categories} tag={tags} reports={replies}/>
    );
}
