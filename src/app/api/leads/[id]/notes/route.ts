import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { noteSchema } from "@/lib/validations/lead";
import { createLeadNote, getLeadById } from "@/server/repositories/lead-repository";

type Params = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, { params }: Params) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Sessao invalida." }, { status: 401 });
  }

  const payload = await request.json();
  const parsed = noteSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { id } = await params;
  const lead = await getLeadById(id);

  if (!lead) {
    return NextResponse.json({ error: "Lead nao encontrado." }, { status: 404 });
  }

  const note = await createLeadNote(id, user.id, parsed.data.noteText);

  if (!note) {
    return NextResponse.json({ error: "Nao foi possivel salvar a nota." }, { status: 400 });
  }

  return NextResponse.json(note, { status: 201 });
}
