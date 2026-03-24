import { logout } from "@/app/actions";
import { getCurrentUser } from "@/lib/auth/session";
import { ShellNav, type LinkItem } from "./shell-nav";

const links: LinkItem[] = [
  { href: "/dashboard", label: "Painel", icon: "dashboard" },
  { href: "/leads", label: "Leads", icon: "leads" },
  { href: "/followups", label: "Follow-ups", icon: "followups" },
  { href: "/settings", label: "Configuracoes", icon: "settings" },
];

export async function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#f8fafc_0%,#dbeafe_32%,#eff6ff_56%,#f8fafc_100%)] text-slate-950">
      <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-4 lg:grid-cols-[280px_1fr] lg:px-6">
        <aside className="rounded-[32px] bg-slate-950 px-6 py-8 text-white shadow-[0_28px_90px_-35px_rgba(15,23,42,0.85)]">
          <div className="mb-10">
            <p className="text-xs uppercase tracking-[0.3em] text-amber-300">SolarFlow AI</p>
            <h1 className="mt-3 text-3xl font-semibold">Gestao comercial para energia solar.</h1>
            <p className="mt-3 text-sm text-slate-300">
              Plataforma operacional para atendimento, qualificacao e acompanhamento de leads em um unico ambiente.
            </p>
          </div>

          <ShellNav links={links} />

          <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm font-semibold">{user?.name}</p>
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{user?.role}</p>
            <form action={logout}>
              <button
                type="submit"
                className="mt-4 w-full rounded-2xl bg-amber-300 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-200"
              >
                Encerrar sessao
              </button>
            </form>
          </div>
        </aside>

        <main>{children}</main>
      </div>
    </div>
  );
}
