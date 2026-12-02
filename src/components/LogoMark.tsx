export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" className="fill-[var(--pb-ink)]" />
      <path
        d="M10 34h6l4-12 6 24 6-18 4 10h18"
        className="pb-pulse-line stroke-[var(--pb-signal)]"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="6 4"
      />
      <circle cx="50" cy="34" r="3.5" className="fill-[var(--pb-signal)]" />
    </svg>
  );
}
