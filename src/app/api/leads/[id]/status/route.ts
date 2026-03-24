import { NextResponse } from "next/server";

import { updateLeadStatusSchema } from "@/lib/validations/lead";
import { updateLeadStatus } from "@/server/repositories/lead-repository";

type Params = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: Params) {
  const payload = await request.json();
  const parsed = updateLeadStatusSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { id } = await params;
  const lead = await updateLeadStatus(id, parsed.data.status);

  if (!lead) {
    return NextResponse.json({ error: "Lead nao encontrado." }, { status: 404 });
  }

  return NextResponse.json(lead);
}
