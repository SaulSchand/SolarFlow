import { cn } from "@/shared/utils";

export function Card({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<"section">) {
  return (
    <section
      {...props}
      className={cn(
        "rounded-[28px] border border-slate-200 bg-white/90 p-6 shadow-[0_24px_80px_-40px_rgba(15,23,42,0.45)] backdrop-blur",
        className,
      )}
    >
      {children}
    </section>
  );
}
