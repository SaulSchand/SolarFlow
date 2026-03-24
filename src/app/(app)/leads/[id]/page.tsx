import { notFound } from "next/navigation";

import { ClassificationBadge } from "@/components/leads/classification-badge";
import { LeadOperationsPanel } from "@/components/leads/lead-operations-panel";
import { StatusBadge } from "@/components/leads/status-badge";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDateTime, formatRelativeDateTime } from "@/shared/utils";
import { getLeadLastActionAt } from "@/server/domain/activity";
import { getLeadOperationalInsight } from "@/server/domain/operations";
import { getLeadById } from "@/server/repositories/lead-repository";
import { listUsers } from "@/server/repositories/user-repository";

type Params = {
  params: Promise<{ id: string }>;
};

export default async function LeadDetailsPage({ params }: Params) {
  const { id } = await params;
  const [lead, users] = await Promise.all([getLeadById(id), listUsers()]);

  if (!lead) {
    notFound();
  }

  const insight = getLeadOperationalInsight(lead);
  const lastActionAt = getLeadLastActionAt(lead);
  const userMap = new Map(users.map((user) => [user.id, user]));
  const assignedUser = lead.assignedUserId ? userMap.get(lead.assignedUserId) : null;
  const hasPendingFollowUp = lead.followUps.some((item) => item.status === "PENDING");

  return (
    <div className="space-y-6 py-2">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Detalhe do Lead</p>
          <h2 className="mt-2 text-4xl font-semibold text-slate-950">{lead.name}</h2>
          <p className="mt-3 text-slate-600">
            {lead.city}/{lead.state} | {lead.phone} | {lead.email ?? "sem e-mail"}
          </p>
          <p className="mt-2 text-sm text-slate-500">Responsavel designado: {assignedUser?.name ?? "Nao atribuido"}</p>
          <p className="mt-2 text-sm text-slate-500">
            Ultima interacao registrada: {formatRelativeDateTime(lastActionAt)}
            {lastActionAt ? ` (${formatDateTime(lastActionAt)})` : ""}
          </p>
          {hasPendingFollowUp ? (
            <p className="mt-2 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
              Pendencia operacional ativa
            </p>
          ) : null}
        </div>
        <div className="flex gap-3">
          <div data-testid="lead-classification">
            <ClassificationBadge value={lead.classification} />
          </div>
          <div data-testid="lead-status-badge">
            <StatusBadge value={lead.status} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <Card>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold">Analise comercial</h3>
                <p className="mt-2 text-sm uppercase tracking-[0.18em] text-slate-500">IA e operacao</p>
              </div>
              {insight.needsHotUnassignedAlert ? (
                <div className="rounded-full bg-rose-100 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-rose-700">
                  Alerta interno: lead quente sem responsavel designado
                </div>
              ) : null}
            </div>

            <p className="mt-4 text-sm leading-7 text-slate-600" data-testid="lead-summary">
              {lead.summary?.aiSummary ?? "Resumo ainda nao gerado para este lead."}
            </p>

            <div className="mt-5 rounded-2xl bg-amber-50 p-5" data-testid="lead-recommendation">
              <p className="text-xs uppercase tracking-[0.18em] text-amber-700">Recomendacao da IA</p>
              <p className="mt-2 text-sm leading-7 text-slate-700">
                {lead.summary?.recommendation ?? "Gere a analise comercial para obter a recomendacao mais adequada."}
              </p>
            </div>

            <div className="mt-4 rounded-2xl bg-slate-950 p-5 text-white">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Proxima acao recomendada</p>
              <p className="mt-2 text-sm leading-7">{insight.nextAction}</p>
            </div>
          </Card>

          <Card>
            <h3 className="text-xl font-semibold">Historico de interacoes</h3>
            <div className="mt-5 space-y-4">
              {lead.messages.length ? (
                lead.messages.map((message) => (
                  <div key={message.id} className="rounded-2xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-slate-500">
                      <span>{message.senderType}</span>
                      <span>{formatDateTime(message.timestamp)}</span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-700">{message.body}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  Nenhuma interacao registrada. O lead ainda nao respondeu por nenhum canal integrado.
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h3 className="text-xl font-semibold">Gestao do lead</h3>
            <div className="mt-5">
              <LeadOperationsPanel
                leadId={lead.id}
                currentStatus={lead.status}
                assignedUserId={lead.assignedUserId}
                nextAction={insight.nextAction}
                users={users.map((user) => ({
                  id: user.id,
                  name: user.name,
                  role: user.role,
                }))}
              />
            </div>
          </Card>

          <Card>
            <h3 className="text-xl font-semibold">Dados do lead</h3>
            <dl className="mt-5 space-y-3 text-sm text-slate-600">
              <div className="flex items-center justify-between"><dt>Consumo medio</dt><dd>{formatCurrency(lead.averageBill)}</dd></div>
              <div className="flex items-center justify-between"><dt>Tipo de imovel</dt><dd>{lead.propertyType}</dd></div>
              <div className="flex items-center justify-between"><dt>Tipo de posse</dt><dd>{lead.ownershipType}</dd></div>
              <div className="flex items-center justify-between"><dt>Nivel de interesse</dt><dd>{lead.interestLevel}</dd></div>
              <div className="flex items-center justify-between"><dt>Urgencia</dt><dd>{lead.urgency}</dd></div>
              <div className="flex items-center justify-between"><dt>Area disponivel</dt><dd>{lead.areaAvailable ?? 0} m2</dd></div>
            </dl>
          </Card>

          <Card>
            <h3 className="text-xl font-semibold">Fila de follow-up</h3>
            <div className="mt-5 space-y-4">
              {lead.followUps.length ? (
                lead.followUps.map((followUp) => (
                  <div key={followUp.id} className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
                    <p className="font-semibold">{followUp.templateKey}</p>
                    <p className="mt-1 text-slate-500">Agendado para {formatDateTime(followUp.scheduledFor)}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.18em] text-slate-500">{followUp.status}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  Nenhum follow-up agendado. Caso o lead permaneca sem tratativa, as automacoes poderao criar a proxima acao.
                </div>
              )}
            </div>
          </Card>

          <Card>
            <h3 className="text-xl font-semibold">Notas internas</h3>
            <div className="mt-5 space-y-4">
              {lead.notes.length ? (
                lead.notes.map((note) => (
                  <div key={note.id} className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
                    <p data-testid={`lead-note-${note.id}`}>{note.noteText}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.18em] text-slate-500">
                      {userMap.get(note.userId)?.name ?? "Usuario"} | {formatDateTime(note.createdAt)}
                    </p>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  Nenhuma observacao interna registrada. Utilize este espaco para documentar contexto comercial e proximos passos.
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
