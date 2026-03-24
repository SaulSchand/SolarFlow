import { getPendingLoginState } from "@/lib/auth/login-verification";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const initialState = (await getPendingLoginState()) ?? undefined;

  return (
    <div className="grid min-h-screen bg-[linear-gradient(135deg,#082f49_0%,#0f172a_40%,#f8fafc_100%)] px-4 py-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="flex items-center px-4 py-12 lg:px-12">
        <div className="max-w-2xl text-white">
          <Badge className="border-amber-200/30 bg-amber-300/15 text-amber-200">SolarFlow AI</Badge>
          <h1 className="mt-8 text-5xl font-semibold text-balance">
            Plataforma comercial para atendimento e acompanhamento de leads em energia solar.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-200">
            Ambiente estruturado para operacoes comerciais, com autenticacao local, integracoes por webhook e suporte a automacoes orientadas por IA.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center">
        <Card className="w-full max-w-md rounded-[32px] p-8">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Acesso</p>
          <h2 className="mt-3 text-3xl font-semibold text-slate-950">Entrar no painel</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Entre com seu e-mail e senha. O acesso so e liberado apos a validacao do codigo enviado para o e-mail do usuario.
          </p>
          <div className="mt-6">
            <LoginForm initialState={initialState} />
          </div>
        </Card>
      </div>
    </div>
  );
}
