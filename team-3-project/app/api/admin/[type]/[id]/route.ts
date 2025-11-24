import { NextRequest, NextResponse } from "next/server";
import { deleteItem } from "@/app/lib/data";

export async function DELETE(req: NextRequest, { params }: { params: { type: string; id: string } }) {
  const { type, id } = params;

  const numericId = parseInt(id, 10);
  if (isNaN(numericId)) return NextResponse.json({ success: false, error: "Invalid ID" }, { status: 400 });

  const success = await deleteItem(numericId, type.toLowerCase());
  return NextResponse.json({ success });
}