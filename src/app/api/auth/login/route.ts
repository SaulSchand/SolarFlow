import { NextResponse } from "next/server";

import { authenticateUser } from "@/lib/auth/authenticate";
import { createPendingLoginChallenge } from "@/lib/auth/login-verification";

export async function POST(request: Request) {
  const payload = await request.json();
  const user = await authenticateUser(payload);

  if (!user) {
    return NextResponse.json({ error: "Credenciais invalidas." }, { status: 401 });
  }

  const state = await createPendingLoginChallenge(user);

  if (state.step !== "verify") {
    return NextResponse.json({ error: state.error ?? "Falha ao iniciar verificacao." }, { status: 503 });
  }

  return NextResponse.json(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      requiresVerification: true,
      message: state.info,
    },
    {
      status: 202,
    },
  );
}
