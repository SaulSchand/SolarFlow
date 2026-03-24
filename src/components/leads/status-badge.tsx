import { Badge } from "@/components/ui/badge";
import { cn } from "@/shared/utils";
import type { LeadStatus } from "@/shared/types/domain";

const variants: Record<LeadStatus, string> = {
  NEW: "border-emerald-200 bg-emerald-50 text-emerald-700",
  QUALIFYING: "border-indigo-200 bg-indigo-50 text-indigo-700",
  CONTACTED: "border-cyan-200 bg-cyan-50 text-cyan-700",
  PROPOSAL: "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700",
  WON: "border-green-200 bg-green-50 text-green-700",
  LOST: "border-slate-200 bg-slate-100 text-slate-600",
};

const labels: Record<LeadStatus, string> = {
  NEW: "Novo",
  QUALIFYING: "Em qualificacao",
  CONTACTED: "Contatado",
  PROPOSAL: "Proposta",
  WON: "Ganho",
  LOST: "Perdido",
};

export function StatusBadge({ value }: { value: LeadStatus }) {
  return <Badge className={cn("border", variants[value])}>{labels[value]}</Badge>;
}
