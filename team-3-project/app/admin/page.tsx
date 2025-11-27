import { getCategories, getGameOverviews, getGameReports, getReplyReports, getReviewReports, getTags } from "../lib/data";
import AdminDashboard from "@/components/admin/home";
import { JSX } from "react";

/**
 * AdminHome server component.
 *
 * Fetches all necessary data for the admin dashboard, including:
 * - Game overviews
 * - Categories
 * - Tags
 * - Game, review, and reply reports
 *
 * Data is fetched in parallel to optimize load time and then
 * passed as props to the client-side `AdminDashboard` component.
 *
 * @async
 * @function AdminHome
 * @returns {Promise<JSX.Element>} The `AdminDashboard` component with the fetched data.
 */
export default async function AdminHome(): Promise<JSX.Element> {
  const [gameReports, reviewReports, replyReports, games, categories, tags] = await Promise.all([
    getGameReports(),
    getReviewReports(),
    getReplyReports(),
    getGameOverviews(),
    getCategories(),
    getTags(),
  ]);

  const totalReports = gameReports.length + reviewReports.length + replyReports.length;
  return (
    <main>
      <meta name="description" content="Access Play admin dashboard. Quickly manage games, categories, tags, user reports, and analytics with a clear overview and voice command support." />
      <head>
        <title>Admin Dashboard</title>
      </head>
      <AdminDashboard 
        games={games} 
        categories={categories} 
        tag={tags} 
        reports={totalReports} 
      />
    </main>
  );
}