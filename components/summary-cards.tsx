import type { computeStats } from "@/lib/inquiries/stats";

type Stats = ReturnType<typeof computeStats>;

export function SummaryCards({ stats }: { stats: Stats }) {
  const cards = [
    { label: "Total", value: stats.total, dot: "bg-ink-muted" },
    { label: "New", value: stats.new, dot: "bg-(--st-new-fg)" },
    { label: "In Progress", value: stats.inProgress, dot: "bg-(--st-progress-fg)" },
    { label: "Converted", value: stats.converted, dot: "bg-(--st-converted-fg)" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
        >
          <dt className="flex items-center gap-2 text-sm font-medium text-ink-muted">
            <span aria-hidden="true" className={`size-2 rounded-full ${c.dot}`} />
            {c.label}
          </dt>
          <dd className="mt-2 text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl">
            {c.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
