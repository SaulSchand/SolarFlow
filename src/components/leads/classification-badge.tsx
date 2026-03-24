import { Badge } from "@/components/ui/badge";
import { cn } from "@/shared/utils";
import type { LeadClassification } from "@/shared/types/domain";

const variants: Record<LeadClassification, string> = {
  HOT: "border-rose-200 bg-rose-50 text-rose-700",
  WARM: "border-amber-200 bg-amber-50 text-amber-700",
  COLD: "border-sky-200 bg-sky-50 text-sky-700",
  INVALID: "border-slate-200 bg-slate-100 text-slate-600",
};

const labels: Record<LeadClassification, string> = {
  HOT: "Quente",
  WARM: "Morno",
  COLD: "Frio",
  INVALID: "Invalido",
};

export function ClassificationBadge({ value }: { value: LeadClassification }) {
  return <Badge className={cn("border", variants[value])}>{labels[value]}</Badge>;
}
