export function StatStrip({
  total,
  unread,
  aiEnabled,
}: {
  total: number;
  unread: number;
  aiEnabled: boolean;
}) {
  const items = [
    { label: "In queue", value: String(total) },
    { label: "Unread", value: String(unread) },
    { label: "AI", value: aiEnabled ? "Live" : "Offline" },
  ];

  return (
    <div className="mb-8 grid grid-cols-3 gap-3">
      {items.map((item, index) => (
        <div
          key={item.label}
          className="pb-panel pb-fade-up px-4 py-3"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--pb-muted)]">
            {item.label}
          </p>
          <p className="pb-display mt-1 text-2xl font-bold text-[var(--pb-ink)]">
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
