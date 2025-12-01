import { NextRequest, NextResponse } from "next/server";
import { updateItem, createItem } from "@/app/lib/data";

export async function PATCH( req: NextRequest,) {
  const { type, id, name } = await req.json();

  if (!id || !name) {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  const success = await updateItem(id, name, type.toLowerCase());
  return NextResponse.json({ success });
}