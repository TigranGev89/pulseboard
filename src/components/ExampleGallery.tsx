"use client";

import { useState, useTransition } from "react";
import {
  addExampleLinkAction,
  loadExampleBookmarksAction,
} from "@/app/actions";
import { EXAMPLE_LINKS } from "@/lib/examples";

export function ExampleGallery() {
  const [message, setMessage] = useState("");
  const [pendingAll, startAll] = useTransition();
  const [pendingUrl, setPendingUrl] = useState<string | null>(null);

  function loadAll() {
    setMessage("");
    startAll(async () => {
      const result = await loadExampleBookmarksAction();
      setMessage(result.message);
    });
  }

  return (
    <section className="pb-fade-up mb-8" style={{ animationDelay: "40ms" }}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="pb-display text-2xl font-bold text-[var(--pb-ink)]">
            Try with examples
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--pb-muted)]">
            Click a card to pull that live page into your queue, or load the full
            demo set at once.
          </p>
        </div>
        <button
          type="button"
          onClick={loadAll}
          disabled={pendingAll}
          className="pb-btn-signal"
        >
          {pendingAll ? "Fetching demos…" : "Load demo queue"}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {EXAMPLE_LINKS.map((example) => {
          const busy = pendingUrl === example.url || pendingAll;
          return (
            <form
              key={example.url}
              action={async (formData) => {
                setPendingUrl(example.url);
                setMessage("");
                try {
                  await addExampleLinkAction(formData);
                  setMessage(`Added live example: ${example.tag}`);
                } finally {
                  setPendingUrl(null);
                }
              }}
              className="pb-panel group relative overflow-hidden p-4 transition hover:border-[var(--pb-ink)]"
            >
              <input type="hidden" name="url" value={example.url} />
              <input type="hidden" name="tag" value={example.tag} />
              <input type="hidden" name="blurb" value={example.blurb} />

              <div
                aria-hidden
                className="absolute inset-y-0 left-0 w-1.5"
                style={{ background: example.accent }}
              />

              <div className="pl-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--pb-muted)]">
                    {example.tag}
                  </p>
                  <span className="text-[10px] font-semibold tracking-wide text-[var(--pb-signal-deep)] opacity-0 transition group-hover:opacity-100">
                    {busy ? "Fetching…" : "Add live →"}
                  </span>
                </div>
                <p className="pb-display mt-2 text-base font-semibold text-[var(--pb-ink)]">
                  {example.blurb}
                </p>
                <p className="mt-2 truncate text-xs text-[var(--pb-muted)]">
                  {example.url}
                </p>
                <button
                  type="submit"
                  disabled={busy}
                  className="pb-btn-ghost mt-3"
                >
                  {busy ? "Fetching live page…" : "Use this example"}
                </button>
              </div>
            </form>
          );
        })}
      </div>

      {message ? (
        <p className="mt-3 text-xs font-medium text-[var(--pb-ok)]">{message}</p>
      ) : null}
    </section>
  );
}
