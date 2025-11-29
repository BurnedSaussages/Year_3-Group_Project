// app/api/admin/analytics/route.ts
import { NextResponse } from "next/server";
import { getGameOverviews, getUsers, getGameReports, getReviewReports, getReplyReports } from "@/app/lib/data";

export async function GET() {
  try {
    const games = await getGameOverviews();
    const users = await getUsers();
    const gameReports = await getGameReports();
    const reviewReports = await getReviewReports();
    const replyReports = await getReplyReports();

    return NextResponse.json({ games, users, gameReports, reviewReports, replyReports });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
