import { FollowUpsQueue } from "@/components/followups/followups-queue";
import { listFollowUps } from "@/server/repositories/lead-repository";

export default async function FollowUpsPage() {
  const followUps = await listFollowUps();

  return (
    <div className="space-y-6 py-2">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Follow-ups</p>
        <h2 className="mt-2 text-4xl font-semibold text-slate-950">Fila de execucao</h2>
        <p className="mt-3 max-w-2xl text-slate-600">
          Ambiente dedicado ao acompanhamento da cadencia comercial, com sincronizacao de automacoes e disparo de follow-ups manuais.
        </p>
      </div>

      <FollowUpsQueue initialItems={followUps} />
    </div>
  );
}
