import { LeadTable } from "@/components/leads/lead-table";
import { listLeads } from "@/server/repositories/lead-repository";

export default async function LeadsPage() {
  const leads = await listLeads();

  return (
    <div className="space-y-6 py-2">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Gestao de Leads</p>
        <h2 className="mt-2 text-4xl font-semibold text-slate-950">Pipeline comercial</h2>
        <p className="mt-3 max-w-2xl text-slate-600">
          Painel central da operacao comercial para priorizacao de leads, acompanhamento das analises e tratamento de pendencias.
        </p>
      </div>

      <LeadTable leads={leads} />
    </div>
  );
}
