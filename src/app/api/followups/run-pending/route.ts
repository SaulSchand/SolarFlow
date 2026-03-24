import { NextResponse } from "next/server";

import { logServerEvent } from "@/shared/logger";
import { runPendingFollowUps } from "@/server/repositories/lead-repository";

export async function POST() {
  try {
    const executed = await runPendingFollowUps();

    return NextResponse.json({
      processed: executed.length,
      items: executed,
    });
  } catch (error) {
    logServerEvent("error", "followup_run_pending_failed", {
      route: "/api/followups/run-pending",
      message: error instanceof Error ? error.message : "unknown_error",
    });
    return NextResponse.json({ error: "Nao foi possivel processar a fila." }, { status: 500 });
  }
}
