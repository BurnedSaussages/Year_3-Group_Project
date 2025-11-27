import AnalyticsCharts from "@/components/admin/analytics";
import {
  getGameOverviews,
  getUsers,
  getGameReports,
  getReviews
} from "@/app/lib/data";

/**
 * AnalyticsPage
 * -------------
 * Server Component that fetches all analytics-related data (games, users,
 * reports, reviews) and renders the main analytics dashboard.
 *
 * Data is loaded in parallel using `Promise.all()` for performance.
 *
 * @async
 * @function AnalyticsPage
 *
 * @returns {Promise<JSX.Element>}
 * Fully rendered admin analytics dashboard.
 *
 * @example
 * // Route: /admin/analytics
 * export default async function AnalyticsPage() {
 *   return <AnalyticsCharts ... />;
 * }
 */
export default async function AnalyticsPage() {
  // Fetch all data in parallel for maximum performance
  const [games, users, gameReports, reviews] = await Promise.all([
    getGameOverviews(),
    getUsers(),
    getGameReports(),
    getReviews()
  ]);

  return (
    <main>
      <div className="p-6">
        <head>
          <title>Analytics</title>
        </head>
        <h1 className="text-3xl font-bold mb-6">Analytics Dashboard</h1>
        <AnalyticsCharts
          games={games}
          users={users}
          gameReports={gameReports}
          reviews={reviews}
        />
      </div>
    </main>
  );
}
