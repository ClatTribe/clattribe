import { NextResponse } from "next/server";
import { NotAllowed } from "@/followups/database";
import { runFollowUps } from "@/followups/run";

export const maxDuration = 60;

/* Called every five minutes by the database (supabase/clatutor/follow_ups_schedule.sql), which also checks the key. */
export async function POST(request: Request) {
  const key = request.headers.get("x-follow-up-key");
  if (!key) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  try {
    return NextResponse.json(await runFollowUps(key));
  } catch (error) {
    if (error instanceof NotAllowed) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
    throw error;
  }
}
