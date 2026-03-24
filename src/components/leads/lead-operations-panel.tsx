"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import type { LeadStatus } from "@/shared/types/domain";

const leadStatuses: LeadStatus[] = ["NEW", "QUALIFYING", "CONTACTED", "PROPOSAL", "WON", "LOST"];

type UserOption = {
  id: string;
  name: string;
  role: string;
};

export function LeadOperationsPanel({
  leadId,
  currentStatus,
  assignedUserId,
  nextAction,
  users,
}: {
  leadId: string;
  currentStatus: LeadStatus;
  assignedUserId?: string | null;
  nextAction: string;
  users: UserOption[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<LeadStatus>(currentStatus);
  const [responsible, setResponsible] = useState(assignedUserId ?? "");
  const [noteText, setNoteText] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function runAction(action: () => Promise<void>) {
    setFeedback(null);
    setError(null);
    startTransition(() => {
      action()
        .then(() => router.refresh())
        .catch((caught: unknown) => {
          const message = caught instanceof Error ? caught.message : "Nao foi possivel concluir a solicitacao.";
          setError(message);
        });
    });
  }

  async function saveStatus() {
    const response = await fetch(`/api/leads/${leadId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      throw new Error("Falha ao atualizar o status.");
    }

    setFeedback("Status atualizado com sucesso.");
  }

  async function saveResponsible() {
    const response = await fetch(`/api/leads/${leadId}/assign`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ assignedUserId: responsible || null }),
    });

    if (!response.ok) {
      throw new Error("Falha ao atualizar o responsavel.");
    }

    setFeedback("Responsavel atualizado com sucesso.");
  }

  async function saveNote() {
    const response = await fetch(`/api/leads/${leadId}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ noteText }),
    });

    if (!response.ok) {
      throw new Error("Falha ao salvar a nota.");
    }

    setNoteText("");
    setFeedback("Observacao registrada com sucesso.");
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-amber-50 p-5">
        <p className="text-xs uppercase tracking-[0.18em] text-amber-700">Proxima acao recomendada</p>
        <p className="mt-2 text-sm leading-7 text-slate-700">{nextAction}</p>
      </div>

      <div className="grid gap-4">
        <label className="grid gap-2 text-sm text-slate-700">
          <span className="font-medium">Status do lead</span>
          <div className="flex gap-3">
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as LeadStatus)}
              data-testid="lead-status-select"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3"
            >
              {leadStatuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => runAction(saveStatus)}
              disabled={isPending}
              data-testid="lead-status-save"
              className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
            >
              Salvar status
            </button>
          </div>
        </label>

        <label className="grid gap-2 text-sm text-slate-700">
          <span className="font-medium">Responsavel designado</span>
          <div className="flex gap-3">
            <select
              value={responsible}
              onChange={(event) => setResponsible(event.target.value)}
              data-testid="lead-assignee-select"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3"
            >
              <option value="">Nao atribuido</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.role})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => runAction(saveResponsible)}
              disabled={isPending}
              data-testid="lead-assignee-save"
              className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
            >
              Definir responsavel
            </button>
          </div>
        </label>

        <label className="grid gap-2 text-sm text-slate-700">
          <span className="font-medium">Registrar observacao interna</span>
          <textarea
            value={noteText}
            onChange={(event) => setNoteText(event.target.value)}
            rows={4}
            data-testid="lead-note-input"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3"
            placeholder="Registre contexto da negociacao, objecoes e proximos passos."
          />
          <button
            type="button"
            onClick={() => runAction(saveNote)}
            disabled={isPending || noteText.trim().length < 4}
            data-testid="lead-note-save"
            className="justify-self-start rounded-2xl bg-amber-300 px-4 py-3 text-sm font-semibold text-slate-950 disabled:opacity-60"
          >
            Salvar observacao
          </button>
        </label>
      </div>

      {feedback ? <p className="text-sm text-emerald-700" data-testid="lead-operation-feedback">{feedback}</p> : null}
      {error ? <p className="text-sm text-rose-600" data-testid="lead-operation-error">{error}</p> : null}
    </div>
  );
}
