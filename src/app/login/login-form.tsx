"use client";

import { useActionState } from "react";
import { LogIn } from "lucide-react";

import { authenticate } from "@/app/actions";
import type { LoginFormState } from "@/shared/types/domain";

const defaultState: LoginFormState = {
  step: "credentials",
};

type LoginFormProps = {
  initialState?: LoginFormState;
};

export function LoginForm({ initialState = defaultState }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(authenticate, initialState);
  const isVerifyStep = state.step === "verify";

  return (
    <form action={formAction} className="space-y-5">
      {isVerifyStep ? (
        <>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {state.info ?? `Digite o codigo enviado para ${state.email}.`}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="code">
              Codigo de verificacao
            </label>
            <input
              id="code"
              name="code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="one-time-code"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 tracking-[0.4em] outline-none transition focus:border-slate-950"
              required
            />
          </div>

          {state.error ? <p className="text-sm text-rose-600">{state.error}</p> : null}

          <button
            type="submit"
            name="intent"
            value="verify"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {isPending ? "Validando..." : "Validar codigo"}
          </button>

          <button
            type="submit"
            name="intent"
            value="resend"
            disabled={isPending}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 font-medium text-slate-700 transition hover:border-slate-400 disabled:opacity-60"
          >
            Reenviar codigo
          </button>
        </>
      ) : (
        <>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="email">
              E-mail
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-950"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="password">
              Senha
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-950"
              required
            />
          </div>

          {state.error ? <p className="text-sm text-rose-600">{state.error}</p> : null}

          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {isPending ? "Entrando..." : "Entrar no painel"}
          </button>
        </>
      )}
    </form>
  );
}
