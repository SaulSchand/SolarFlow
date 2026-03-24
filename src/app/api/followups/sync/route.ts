import { NextResponse } from "next/server";

import { logServerEvent } from "@/shared/logger";
import { syncOperationalFollowUps } from "@/server/repositories/lead-repository";

export async function POST() {
  try {
    const created = await syncOperationalFollowUps();

    return NextResponse.json({
      created: created.length,
      items: created,
    });
  } catch (error) {
    logServerEvent("error", "followup_sync_failed", {
      route: "/api/followups/sync",
      message: error instanceof Error ? error.message : "unknown_error",
    });
    return NextResponse.json({ error: "Nao foi possivel sincronizar automacoes." }, { status: 500 });
  }
}
