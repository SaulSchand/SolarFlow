import { SettingsForm } from "@/components/settings/settings-form";
import { Card } from "@/components/ui/card";
import { getCompanySetting } from "@/server/repositories/lead-repository";

export default async function SettingsPage() {
  const settings = await getCompanySetting();

  return (
    <div className="space-y-6 py-2">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Configuracoes</p>
        <h2 className="mt-2 text-4xl font-semibold text-slate-950">Configuracoes da operacao</h2>
        <p className="mt-3 max-w-2xl text-slate-600">
          Parametrizacao centralizada da operacao, incluindo regras comerciais, mensagem inicial e diretrizes operacionais.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h3 className="text-xl font-semibold">Empresa</h3>
          <div className="mt-5">
            <SettingsForm initialSettings={settings} />
          </div>
        </Card>

        <Card>
          <h3 className="text-xl font-semibold">Regras de classificacao</h3>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-rose-50 p-4">
              <p className="text-sm text-slate-500">Lead quente</p>
              <p className="mt-1 text-2xl font-semibold">R$ {settings.classificationRules.hotBillThreshold}</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-4">
              <p className="text-sm text-slate-500">Lead morno</p>
              <p className="mt-1 text-2xl font-semibold">R$ {settings.classificationRules.warmBillThreshold}</p>
            </div>
            <div className="rounded-2xl bg-slate-100 p-4">
              <p className="text-sm text-slate-500">UFs bloqueadas</p>
              <p className="mt-1 text-2xl font-semibold">{settings.classificationRules.invalidStates.join(", ")}</p>
            </div>
          </div>
          <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">
            {settings.welcomeMessage}
          </div>
        </Card>
      </div>
    </div>
  );
}
