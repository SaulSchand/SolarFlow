import Link from "next/link";
import { ArrowUpRight, Clock3, FileText, Flame, Send, Users } from "lucide-react";

import { MetricCard } from "@/components/dashboard/metric-card";
import { LeadTable } from "@/components/leads/lead-table";
import { Card } from "@/components/ui/card";
import { formatDateTime, formatRelativeDateTime } from "@/shared/utils";
import { getLeadOperationalInsight } from "@/server/domain/operations";
import { getDashboardMetrics } from "@/server/repositories/dashboard-repository";
import { getCompanySetting, listLeads } from "@/server/repositories/lead-repository";

export default async function DashboardPage() {
  const [metrics, leads, settings] = await Promise.all([
    getDashboardMetrics(),
    listLeads(),
    getCompanySetting(),
  ]);

  const latestLeads = leads.slice(0, 3);
  const hotWithoutOwner = leads.filter((lead) => lead.classification === "HOT" && !lead.assignedUserId).slice(0, 3);
  const waitingAction = leads.filter((lead) => getLeadOperationalInsight(lead).waitingAction).slice(0, 4);
  const pendingToday = leads.filter((lead) => lead.followUps.some((item) => item.status === "PENDING")).slice(0, 4);

  return (
    <div className="space-y-6 py-2">
      <section className="rounded-[32px] bg-slate-950 px-8 py-10 text-white">
        <p className="text-sm uppercase tracking-[0.28em] text-amber-300">Operacao Comercial</p>
        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-semibold text-balance">
              Painel executivo para acompanhamento da operacao em tempo real.
            </h2>
            <p className="mt-4 text-base text-slate-300">
              A equipe acompanha a entrada de leads, prioridades operacionais, analises geradas e a fila de follow-up no mesmo painel.
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-slate-300">
            Ultimo lead registrado {formatRelativeDateTime(metrics.lastLeadReceivedAt)}.
            <div className="mt-1 text-xs text-slate-400">
              {metrics.lastLeadReceivedAt ? formatDateTime(metrics.lastLeadReceivedAt) : "Sem registros ainda"}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="Leads do Dia" value={String(metrics.leadsToday)} detail="Registros recebidos ao longo do dia." />
        <MetricCard label="Analises do Dia" value={String(metrics.summariesToday)} detail="Analises comerciais geradas no periodo." />
        <MetricCard label="Follow-ups do Dia" value={String(metrics.followUpsCreatedToday)} detail="Acoes programadas para sustentar a cadencia comercial." />
        <MetricCard label="Pendencias" value={String(metrics.pendingFollowUps)} detail="Itens aguardando tratamento operacional." />
        <MetricCard label="Enviados no Dia" value={String(metrics.followUpsSentToday)} detail="Follow-ups efetivamente concluídos no periodo." />
        <MetricCard label="Aguardando Tratativa" value={String(metrics.leadsAwaitingAction)} detail="Leads com pendencia operacional ou alerta ativo." />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.5fr_0.9fr]">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-semibold text-slate-950">Leads recentes</h3>
              <p className="text-sm text-slate-500">Visao consolidada das oportunidades em andamento.</p>
            </div>
            <Link href="/leads" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
              Acessar pipeline
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <LeadTable leads={latestLeads} />
        </div>

        <div className="space-y-4">
          <Card>
            <div className="flex items-center gap-3">
              <Flame className="h-5 w-5 text-rose-500" />
              <h3 className="text-xl font-semibold">Prioridades operacionais</h3>
            </div>
            <ul className="mt-5 space-y-4 text-sm text-slate-600">
              {hotWithoutOwner.length ? (
                hotWithoutOwner.map((lead) => (
                  <li key={lead.id} className="rounded-2xl bg-rose-50 p-4">
                    {lead.name} foi classificado como lead quente e ainda nao possui responsavel designado. Recomendamos atribuicao imediata.
                  </li>
                ))
              ) : (
                <li className="rounded-2xl bg-emerald-50 p-4">Nao ha leads quentes sem responsavel designado neste momento.</li>
              )}
            </ul>
          </Card>

          <Card>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <Users className="h-5 w-5 text-slate-700" />
                <p className="mt-3 text-sm text-slate-500">Leads quentes sem responsavel</p>
                <p className="mt-1 text-2xl font-semibold">{metrics.hotLeadsWithoutOwner}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <Clock3 className="h-5 w-5 text-slate-700" />
                <p className="mt-3 text-sm text-slate-500">Prazo padrao de retorno</p>
                <p className="mt-1 text-2xl font-semibold">{settings.followUpDelayHours}h</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <FileText className="h-5 w-5 text-slate-700" />
                <p className="mt-3 text-sm text-slate-500">Analises geradas</p>
                <p className="mt-1 text-2xl font-semibold">{metrics.summariesGenerated}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <Send className="h-5 w-5 text-slate-700" />
                <p className="mt-3 text-sm text-slate-500">Follow-ups concluídos</p>
                <p className="mt-1 text-2xl font-semibold">{metrics.sentFollowUps}</p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {waitingAction.length ? (
                waitingAction.map((lead) => (
                  <div key={lead.id} className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
                    <p className="font-semibold">{lead.name}</p>
                    <p className="mt-1">{getLeadOperationalInsight(lead).nextAction}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  Nao ha pendencias operacionais criticas no momento.
                </div>
              )}
            </div>
          </Card>

          <Card>
            <h3 className="text-xl font-semibold">Indicadores operacionais</h3>
            <div className="mt-5 space-y-3 text-sm text-slate-700">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="font-semibold">Leads aguardando tratativa</p>
                <p className="mt-1">{metrics.leadsAwaitingAction} lead(s) demandam acao imediata da equipe.</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="font-semibold">Follow-ups pendentes</p>
                <p className="mt-1">{metrics.pendingFollowUps} item(ns) ainda aguardam execucao.</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="font-semibold">Fila operacional do dia</p>
                <p className="mt-1">
                  {pendingToday.length
                    ? `${pendingToday.length} lead(s) apresentam pendencia operacional no momento.`
                    : "Nao ha gargalos operacionais abertos no momento."}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
