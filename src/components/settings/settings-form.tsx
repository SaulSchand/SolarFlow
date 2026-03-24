"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import type { CompanySetting } from "@/shared/types/domain";

export function SettingsForm({ initialSettings }: { initialSettings: CompanySetting }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    companyName: initialSettings.companyName,
    coverageArea: initialSettings.coverageArea,
    workingHours: initialSettings.workingHours,
    welcomeMessage: initialSettings.welcomeMessage,
    followUpDelayHours: String(initialSettings.followUpDelayHours),
    hotBillThreshold: String(initialSettings.classificationRules.hotBillThreshold),
    warmBillThreshold: String(initialSettings.classificationRules.warmBillThreshold),
    invalidStates: initialSettings.classificationRules.invalidStates.join(", "),
  });

  function updateField(name: keyof typeof form, value: string) {
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function submit() {
    setFeedback(null);
    setError(null);

    startTransition(async () => {
      const response = await fetch("/api/settings/company", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          companyName: form.companyName,
          coverageArea: form.coverageArea,
          workingHours: form.workingHours,
          welcomeMessage: form.welcomeMessage,
          followUpDelayHours: Number(form.followUpDelayHours),
          classificationRules: {
            hotBillThreshold: Number(form.hotBillThreshold),
            warmBillThreshold: Number(form.warmBillThreshold),
            invalidStates: form.invalidStates
              .split(",")
              .map((item) => item.trim().toUpperCase())
              .filter(Boolean),
          },
        }),
      });

      if (!response.ok) {
        setError("Nao foi possivel salvar as configuracoes da operacao.");
        return;
      }

      setFeedback("Configuracoes atualizadas com sucesso.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm text-slate-700">
          <span>Nome da empresa</span>
          <input
            value={form.companyName}
            onChange={(event) => updateField("companyName", event.target.value)}
            data-testid="settings-company-name"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3"
          />
        </label>
        <label className="grid gap-2 text-sm text-slate-700">
          <span>Area de cobertura</span>
          <input
            value={form.coverageArea}
            onChange={(event) => updateField("coverageArea", event.target.value)}
            data-testid="settings-coverage-area"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3"
          />
        </label>
        <label className="grid gap-2 text-sm text-slate-700">
          <span>Horario de atendimento</span>
          <input
            value={form.workingHours}
            onChange={(event) => updateField("workingHours", event.target.value)}
            data-testid="settings-working-hours"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3"
          />
        </label>
        <label className="grid gap-2 text-sm text-slate-700">
          <span>Prazo padrao de follow-up (h)</span>
          <input
            type="number"
            min="1"
            max="72"
            value={form.followUpDelayHours}
            onChange={(event) => updateField("followUpDelayHours", event.target.value)}
            data-testid="settings-followup-delay"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3"
          />
        </label>
        <label className="grid gap-2 text-sm text-slate-700">
          <span>Faixa de lead quente</span>
          <input
            type="number"
            min="1"
            value={form.hotBillThreshold}
            onChange={(event) => updateField("hotBillThreshold", event.target.value)}
            data-testid="settings-hot-threshold"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3"
          />
        </label>
        <label className="grid gap-2 text-sm text-slate-700">
          <span>Faixa de lead morno</span>
          <input
            type="number"
            min="1"
            value={form.warmBillThreshold}
            onChange={(event) => updateField("warmBillThreshold", event.target.value)}
            data-testid="settings-warm-threshold"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3"
          />
        </label>
      </div>

      <label className="grid gap-2 text-sm text-slate-700">
        <span>UFs bloqueadas</span>
        <input
          value={form.invalidStates}
          onChange={(event) => updateField("invalidStates", event.target.value)}
          data-testid="settings-invalid-states"
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3"
          placeholder="AM, RR"
        />
      </label>

      <label className="grid gap-2 text-sm text-slate-700">
        <span>Mensagem inicial de atendimento</span>
        <textarea
          rows={5}
          value={form.welcomeMessage}
          onChange={(event) => updateField("welcomeMessage", event.target.value)}
          data-testid="settings-welcome-message"
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3"
        />
      </label>

      <button
        type="button"
        onClick={submit}
        disabled={isPending}
        data-testid="settings-save"
        className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        Salvar configuracoes
      </button>

      {feedback ? <p className="text-sm text-emerald-700" data-testid="settings-feedback">{feedback}</p> : null}
      {error ? <p className="text-sm text-rose-600" data-testid="settings-error">{error}</p> : null}
    </div>
  );
}
