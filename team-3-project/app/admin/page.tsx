import { getCategories, getGameOverviews, getGameReports, getReplyReports, getReviewReports, getTags } from "../lib/data";
import AdminDashboard from "@/components/admin/home";
import { JSX } from "react";

/**
 * AdminHome server component.
 *
 * This component fetches all necessary data for the admin dashboard
 * including games, categories, tags, and reports. It then passes
 * the fetched data as props to the client-side AdminDashboard component.
 *
 * @returns {Promise<JSX.Element>} The AdminDashboard component with data props.
 */
export default async function AdminHome(): Promise<JSX.Element> {
  // Fetch all data in parallel to minimize load time
  const [gameReports, reviewReports, replyReports, games, categories, tags] = await Promise.all([
    getGameReports(),
    getReviewReports(),
    getReplyReports(),
    getGameOverviews(),
    getCategories(),
    getTags(),
  ]);

  // Total number of reports (game, review, and reply reports)
  const totalReports = gameReports.length + reviewReports.length + replyReports.length;

  // Render the AdminDashboard with fetched data
  return (
    <AdminDashboard 
      games={games} 
      categories={categories} 
      tag={tags} 
      reports={totalReports} 
    />
  );
}
