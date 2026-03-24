import { Card } from "@/components/ui/card";

export function MetricCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Card className="bg-slate-950 text-white">
      <p className="text-sm uppercase tracking-[0.24em] text-slate-400">{label}</p>
      <p className="mt-6 text-4xl font-semibold">{value}</p>
      <p className="mt-3 text-sm text-slate-300">{detail}</p>
    </Card>
  );
}
