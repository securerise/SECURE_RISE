// Week-over-week % change badge — matches the dashboard stat cards.
// changePercent == null/undefined renders nothing; 0 renders red "↘ 0.0%".
export default function StatChangeBadge({
  changePercent,
}: {
  changePercent?: number | null;
}) {
  if (changePercent == null) return null;
  const percentage = changePercent ?? 0;
  const isPositive = percentage > 0;

  return (
    <div className="flex justify-between items-center gap-2">
      <span
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold ${
          isPositive
            ? "text-emerald-500 bg-emerald-500/10"
            : "text-red-500 bg-red-500/10"
        }`}
      >
        {isPositive ? "↗" : "↘"}
        {Math.abs(percentage).toFixed(1)}%
      </span>
      <span className="text-[10px] text-muted-foreground font-medium">
        vs prev week
      </span>
    </div>
  );
}
