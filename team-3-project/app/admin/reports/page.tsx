import {
  getGameOverviews,
  getGameReports,
  getReplyReports,
  getReviewReplies,
  getReviewReports,
  getReviews,
  getUsers,
} from "@/app/lib/data";
import PendingReports from "@/components/admin/pendingReports";
import {
  GameReports,
  ReviewReports,
  ReplyReports,
  User,
  GameOverview,
  Review,
  ReviewReply
} from "@/app/lib/definitions";

/**
 * PendingReportsPage
 * ------------------
 * Server Component that loads all types of reports and filters them down to
 * only **pending** items. These include:
 *
 *  - Pending game reports
 *  - Pending review reports
 *  - Pending reply reports
 *
 * It also fetches all users, games, reviews, and replies so the
 * `PendingReports` component can render full contextual details.
 *
 * @async
 * @function PendingReportsPage
 *
 * @returns {Promise<JSX.Element>}
 * A fully-rendered `<PendingReports />` component containing all pending
 * moderation items with the necessary relational data.
 *
 * @example
 * // Renders at route: /admin/pending
 * export default async function PendingReportsPage() {
 *   return <PendingReports {...data} />;
 * }
 */
export default async function PendingReportsPage() {
  // Fetch all data
  const gameReports: GameReports[] = await getGameReports();
  const reviewReports: ReviewReports[] = await getReviewReports();
  const replyReports: ReplyReports[] = await getReplyReports();
  const reviews: Review[] = await getReviews();
  const replies: ReviewReply[] = await getReviewReplies();
  const users: User[] = await getUsers();
  const games: GameOverview[] = await getGameOverviews();

  // Filter pending reports
  const pendingGameReports = gameReports.filter(r => r.status === "PENDING");
  const pendingReviewReports = reviewReports.filter(r => r.status === "PENDING");
  const pendingReplyReports = replyReports.filter(r => r.status === "PENDING");

  return (
    <main>
      <head>
        <title>Tags</title>
      </head>
      <PendingReports
        pendingGameReports={pendingGameReports}
        pendingReviewReports={pendingReviewReports}
        pendingReplyReports={pendingReplyReports}
        users={users}
        games={games}
        replies={replies}
        reviews={reviews}
      />
    </main>
  );
}
