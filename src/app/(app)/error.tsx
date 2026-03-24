"use client";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-6 py-2">
      <div className="rounded-[32px] border border-rose-200 bg-rose-50 px-8 py-10">
        <p className="text-sm uppercase tracking-[0.28em] text-rose-600">Erro operacional</p>
        <h2 className="mt-3 text-3xl font-semibold text-slate-950">Nao foi possivel carregar esta area</h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
          Revise os logs do servidor para detalhes adicionais e tente novamente. Mensagem tecnica: {error.message}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
        >
          Tentar novamente
        </button>
      </div>
    </div>
  );
}
