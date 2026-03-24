import Link from "next/link";

import { Card } from "@/components/ui/card";
import { formatCurrency, formatDateTime } from "@/shared/utils";
import type { Lead } from "@/shared/types/domain";
import { ClassificationBadge } from "./classification-badge";
import { StatusBadge } from "./status-badge";

export function LeadTable({ leads }: { leads: Lead[] }) {
  if (!leads.length) {
    return (
      <Card className="rounded-[28px] border-dashed border-slate-300 bg-slate-50 text-center">
        <p className="text-lg font-semibold text-slate-950">Nenhum lead encontrado</p>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          Use o webhook `POST /api/webhooks/leads` ou a rota `POST /api/leads` para iniciar a operacao do piloto.
        </p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden p-0">
      <table className="min-w-full divide-y divide-slate-200 text-left">
        <thead className="bg-slate-50 text-xs uppercase tracking-[0.18em] text-slate-500">
          <tr>
            <th className="px-6 py-4">Lead</th>
            <th className="px-6 py-4">Classificacao</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Conta</th>
            <th className="px-6 py-4">Origem</th>
            <th className="px-6 py-4">Atualizado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {leads.map((lead) => (
            <tr key={lead.id} data-testid={`lead-row-${lead.id}`} className="transition hover:bg-slate-50/80">
              <td className="px-6 py-4">
                <Link href={`/leads/${lead.id}`} className="block" data-testid={`lead-link-${lead.id}`}>
                  <p className="font-semibold text-slate-950">{lead.name}</p>
                  <p className="text-sm text-slate-500">
                    {lead.city}/{lead.state} - {lead.phone}
                  </p>
                </Link>
              </td>
              <td className="px-6 py-4">
                <ClassificationBadge value={lead.classification} />
              </td>
              <td className="px-6 py-4">
                <StatusBadge value={lead.status} />
              </td>
              <td className="px-6 py-4 text-sm text-slate-700">{formatCurrency(lead.averageBill)}</td>
              <td className="px-6 py-4 text-sm capitalize text-slate-700">{lead.source.replace("-", " ")}</td>
              <td className="px-6 py-4 text-sm text-slate-500">{formatDateTime(lead.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
