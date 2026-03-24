export default function AppLoading() {
  return (
    <div className="space-y-6 py-2">
      <div className="rounded-[32px] bg-slate-950 px-8 py-10 text-white">
        <div className="h-4 w-40 animate-pulse rounded-full bg-white/15" />
        <div className="mt-4 h-10 w-full max-w-2xl animate-pulse rounded-3xl bg-white/10" />
        <div className="mt-4 h-4 w-full max-w-xl animate-pulse rounded-full bg-white/10" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="rounded-[28px] bg-slate-950 p-6">
            <div className="h-4 w-28 animate-pulse rounded-full bg-white/15" />
            <div className="mt-6 h-10 w-20 animate-pulse rounded-2xl bg-white/10" />
            <div className="mt-4 h-4 w-full animate-pulse rounded-full bg-white/10" />
          </div>
        ))}
      </div>
    </div>
  );
}
