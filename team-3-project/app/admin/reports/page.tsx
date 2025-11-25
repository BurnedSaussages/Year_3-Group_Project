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
  import { GameReports, ReviewReports, ReplyReports, User, GameOverview, Review, ReviewReply } from "@/app/lib/definitions";
  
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
      <PendingReports
        pendingGameReports={pendingGameReports}
        pendingReviewReports={pendingReviewReports}
        pendingReplyReports={pendingReplyReports}
        users={users}
        games={games}
        replies={replies}
        reviews={reviews}
      />
    );
  }
  