import { NextResponse } from "next/server";

import { logServerEvent } from "@/shared/logger";
import { sendFollowUp } from "@/server/repositories/lead-repository";

type Params = {
  params: Promise<{ id: string }>;
};

export async function POST(_: Request, { params }: Params) {
  try {
    const { id } = await params;
    const item = await sendFollowUp(id);

    if (!item) {
      return NextResponse.json({ error: "Follow-up nao encontrado." }, { status: 404 });
    }

    return NextResponse.json(item);
  } catch (error) {
    logServerEvent("error", "followup_send_failed", {
      route: "/api/followups/[id]/send",
      message: error instanceof Error ? error.message : "unknown_error",
    });
    return NextResponse.json({ error: "Nao foi possivel disparar o follow-up." }, { status: 500 });
  }
}
