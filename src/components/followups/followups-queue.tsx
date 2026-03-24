"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/shared/utils";

type FollowUpItem = {
  id: string;
  leadId: string;
  scheduledFor: string;
  status: string;
  templateKey: string;
  sentAt: string | null;
  lead: {
    id: string;
    name: string;
    city: string;
    state: string;
    classification: string;
  };
};

export function FollowUpsQueue({ initialItems }: { initialItems: FollowUpItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function setStateSafe(updater: () => Promise<void>) {
    setFeedback(null);
    setError(null);
    startTransition(() => {
      updater().catch((caught: unknown) => {
        const message = caught instanceof Error ? caught.message : "Nao foi possivel concluir a solicitacao.";
        setError(message);
      });
    });
  }

  async function syncAutomation() {
    const response = await fetch("/api/followups/sync", {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Falha ao sincronizar automacoes.");
    }

    const payload = await response.json();
    setFeedback(payload.created ? `${payload.created} follow-up(s) automatico(s) criado(s).` : "Nenhuma automacao adicional identificada.");
    router.refresh();
  }

  async function runPending() {
    const response = await fetch("/api/followups/run-pending", {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Falha ao disparar a fila pendente.");
    }

    const payload = await response.json();
    const processedIds = new Set((payload.items as Array<{ id: string }>).map((item) => item.id));
    setItems((current) =>
      current.map((item) =>
        processedIds.has(item.id)
          ? {
              ...item,
              status: "SENT",
              sentAt: new Date().toISOString(),
            }
          : item,
      ),
    );
    setFeedback(payload.processed ? `${payload.processed} follow-up(s) processado(s).` : "Nao ha follow-ups pendentes para processamento.");
    router.refresh();
  }

  async function sendManually(id: string) {
    const response = await fetch(`/api/followups/${id}/send`, {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Falha ao disparar o follow-up manualmente.");
    }

    const item = await response.json();
    setItems((current) =>
      current.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              status: item.status,
              sentAt: item.sentAt,
            }
          : entry,
      ),
    );
    setFeedback("Follow-up registrado como enviado com sucesso.");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setStateSafe(syncAutomation)}
          disabled={isPending}
          data-testid="followups-sync-button"
          className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          Sincronizar automacoes
        </button>
        <button
          type="button"
          onClick={() => setStateSafe(runPending)}
          disabled={isPending}
          data-testid="followups-run-pending-button"
          className="rounded-2xl bg-amber-300 px-4 py-3 text-sm font-semibold text-slate-950 disabled:opacity-60"
        >
          Disparar fila pendente
        </button>
      </div>

      {feedback ? <p className="text-sm text-emerald-700" data-testid="followups-feedback">{feedback}</p> : null}
      {error ? <p className="text-sm text-rose-600" data-testid="followups-error">{error}</p> : null}

      <div className="grid gap-4">
        {!items.length ? (
          <Card className="rounded-[28px] border-dashed border-slate-300 bg-slate-50 text-center">
            <p className="text-lg font-semibold text-slate-950">Nao ha follow-ups na fila</p>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              A fila sera atualizada automaticamente conforme novos leads forem recebidos e as regras operacionais forem sincronizadas.
            </p>
          </Card>
        ) : null}
        {items.map((item) => (
          <Card key={item.id} data-testid={`followup-card-${item.id}`} className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-lg font-semibold text-slate-950">{item.lead.name}</p>
              <p className="text-sm text-slate-500">
                {item.templateKey} - {item.lead.city}/{item.lead.state} - {item.lead.classification}
              </p>
              <p className="mt-2 text-sm text-slate-600">Agendado: {formatDateTime(item.scheduledFor)}</p>
            </div>

            <div className="flex flex-col items-start gap-3 lg:items-end">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500" data-testid={`followup-status-${item.id}`}>{item.status}</p>
              <button
                type="button"
                onClick={() => setStateSafe(() => sendManually(item.id))}
                disabled={isPending || item.status === "SENT"}
                data-testid={`followup-send-${item.id}`}
                className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
              >
                {item.status === "SENT" ? "Enviado" : "Enviar agora"}
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
