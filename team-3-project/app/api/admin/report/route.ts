import { removeItemByType, updateReportStatus } from "@/app/lib/data";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const body = await req.json();
    const { type, id, status } = body as {
      type: "game" | "review" | "reply";
      id: number;
      status: "DISMISS" | "REMOVE" | "REMOVE_ITEM";
    };
  
    try {
      if (status === "DISMISS") {
        await updateReportStatus(type, id, "DISMISSED");
      } else if (status === "REMOVE") {
        await updateReportStatus(type, id, "REMOVED");
      } else if (status === "REMOVE_ITEM") {
        await removeItemByType(type, id);
      }
  
      return NextResponse.json({ message: "Success" });
    } catch (err) {
      console.error(err);
      return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
  }
  