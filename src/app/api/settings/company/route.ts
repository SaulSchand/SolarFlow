import { NextResponse } from "next/server";

import { logServerEvent } from "@/shared/logger";
import { companySettingsSchema } from "@/lib/validations/settings";
import { getCompanySetting, updateCompanySetting } from "@/server/repositories/lead-repository";

export async function GET() {
  try {
    const settings = await getCompanySetting();
    return NextResponse.json(settings);
  } catch (error) {
    logServerEvent("error", "settings_get_failed", {
      route: "/api/settings/company",
      error,
    });
    return NextResponse.json({ error: "Configuracoes da empresa nao estao disponiveis." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON invalido nas configuracoes." }, { status: 400 });
  }

  const parsed = companySettingsSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const settings = await updateCompanySetting(parsed.data);
    return NextResponse.json(settings);
  } catch (error) {
    logServerEvent("error", "settings_update_failed", {
      route: "/api/settings/company",
      error,
    });
    return NextResponse.json({ error: "Nao foi possivel salvar as configuracoes." }, { status: 500 });
  }
}
