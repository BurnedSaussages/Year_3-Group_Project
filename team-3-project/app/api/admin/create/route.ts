import { createItem } from "@/app/lib/data";
import { NextRequest, NextResponse } from "next/server";

// Utility to recursively convert BigInt to string
function serializeBigInts(obj: any): any {
  if (typeof obj === "bigint") return obj.toString();
  if (Array.isArray(obj)) return obj.map(serializeBigInts);
  if (obj && typeof obj === "object") {
    return Object.fromEntries(
      Object.entries(obj).map(([k, v]) => [k, serializeBigInts(v)])
    );
  }
  return obj;
}

export async function POST(req: NextRequest) {  
  const { type, name } = await req.json();

  if (!name) {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  const item = await createItem(name, type.toLowerCase());
  const serializedItem = serializeBigInts(item);

  return NextResponse.json({ success: true, item: serializedItem });
}
