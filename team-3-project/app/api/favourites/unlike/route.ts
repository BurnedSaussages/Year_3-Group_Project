import { NextRequest, NextResponse } from "next/server";
import { removeFavourite } from "@/app/lib/scripts/favourites";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, gameId } = body;

    if (!userId || !gameId) {
      return NextResponse.json({ success: false, error: "Missing userId or gameId" }, { status: 400 });
    }

    const success = await removeFavourite(userId, gameId);
    return NextResponse.json({ success });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
