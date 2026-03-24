"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ClipboardList, Settings2, SunMedium } from "lucide-react";

import { cn } from "@/shared/utils";

const icons = {
  dashboard: BarChart3,
  leads: ClipboardList,
  followups: SunMedium,
  settings: Settings2,
} as const;

export type LinkItem = {
  href: string;
  label: string;
  icon: keyof typeof icons;
};

export function ShellNav({ links }: { links: LinkItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="space-y-2">
      {links.map(({ href, label, icon }) => {
        const ResolvedIcon = icons[icon];
        const isActive = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
              isActive
                ? "bg-white text-slate-950 shadow-[inset_0_0_0_1px_rgba(15,23,42,0.06)]"
                : "text-slate-300 hover:bg-white/10 hover:text-white",
            )}
          >
            <ResolvedIcon
              className={cn(
                "h-4 w-4 shrink-0",
                isActive ? "text-slate-950" : "text-slate-300",
              )}
            />
            <span className={cn(isActive ? "text-slate-950" : "text-slate-100")}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
