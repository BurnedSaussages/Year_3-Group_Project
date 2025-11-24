import { NextRequest, NextResponse } from "next/server";
import { updateItem, createItem } from "@/app/lib/data";

export async function PATCH(req: NextRequest, { params }: { params: { type: string } }) {
  const { type } = params;
  const { id, name } = await req.json();
  if (!id || !name) return NextResponse.json({ success: false }, { status: 400 });

  const success = await updateItem(id, name, type.toLowerCase());
  return NextResponse.json({ success });
}

export async function POST(req: NextRequest, { params }: { params: { type: string } }) {
  const { type } = params;
  const { name } = await req.json();
  if (!name) return NextResponse.json({ success: false }, { status: 400 });

  const item = await createItem(name, type.toLowerCase());
  return NextResponse.json({ success: true, item });
}
