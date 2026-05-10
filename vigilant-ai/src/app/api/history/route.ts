import { NextResponse } from "next/server";
import { getHistoryEntries } from "@/lib/history-store";

export async function GET() {
  const entries = await getHistoryEntries();
  return NextResponse.json(entries);
}
