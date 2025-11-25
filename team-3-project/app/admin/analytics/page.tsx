import AnalyticsCharts from '@/components/admin/analytics';
import { getGameOverviews, getUsers, getGameReports, getReviews } from '@/app/lib/data';

export default async function AnalyticsPage() {
  // Fetch all data from database
  const [games, users, gameReports, reviews] = await Promise.all([
    getGameOverviews(),
    getUsers(),
    getGameReports(),
    getReviews(),
  ]);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Analytics Dashboard</h1>
      <AnalyticsCharts games={games} users={users} gameReports={gameReports} reviews={reviews} />
    </div>
  );
}
