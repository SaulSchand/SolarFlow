import { NextResponse } from "next/server";

import { listFollowUps } from "@/server/repositories/lead-repository";

export async function GET() {
  const followUps = await listFollowUps();
  return NextResponse.json(followUps);
}
