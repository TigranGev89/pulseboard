import { LogoMark } from "@/components/LogoMark";

export function SiteFooter() {
  return (
    <footer className="mt-14 border-t border-[var(--pb-line)] pt-8 pb-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <LogoMark className="h-8 w-8" />
          <div>
            <p className="pb-display text-sm font-bold text-[var(--pb-ink)]">
              PulseBoard
            </p>
            <p className="text-xs text-[var(--pb-muted)]">
              Save live links. Let Gemini coach what to read next.
            </p>
          </div>
        </div>
        <p className="text-xs text-[var(--pb-muted)]">
          Built with Next.js · Server Actions · free-tier Gemini
        </p>
      </div>
    </footer>
  );
}
