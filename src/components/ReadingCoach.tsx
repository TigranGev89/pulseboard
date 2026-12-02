"use client";

import { useState, useTransition } from "react";
import { getCoachAdviceAction } from "@/app/actions";
import type { ReadingCoachResult } from "@/lib/ai";

export function ReadingCoach({
  initialAdvice,
  aiEnabled,
}: {
  initialAdvice: ReadingCoachResult;
  aiEnabled: boolean;
}) {
  const [advice, setAdvice] = useState(initialAdvice);
  const [message, setMessage] = useState(
    aiEnabled
      ? "Powered by free-tier Gemini when your key is set."
      : "Running without an API key — local coaching only.",
  );
  const [pending, startTransition] = useTransition();

  function refresh() {
    startTransition(async () => {
      const result = await getCoachAdviceAction();
      if (result.advice) {
        setAdvice(result.advice);
      }
      setMessage(result.message);
    });
  }

  return (
    <section className="relative overflow-hidden border border-[var(--pb-ink)] bg-[var(--pb-ink)] p-5 text-white sm:p-6">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[var(--pb-signal)]/25 blur-2xl"
      />
      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--pb-signal)]">
            AI Reading Coach
          </p>
          <h2 className="pb-display mt-1 text-xl font-bold">
            What should you read next?
          </h2>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={pending}
          className="border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide hover:bg-white/15 disabled:opacity-60"
        >
          {pending ? "Thinking…" : "Ask AI"}
        </button>
      </div>

      <div className="relative mt-5 space-y-2">
        <p className="pb-display text-lg font-semibold">{advice.recommendation}</p>
        <p className="text-sm leading-relaxed text-white/75">{advice.reason}</p>
        <p className="text-sm text-white/90">
          <span className="font-semibold text-[var(--pb-signal)]">Focus:</span>{" "}
          {advice.focus}
        </p>
      </div>

      <p className="relative mt-5 text-xs text-white/50">{message}</p>
    </section>
  );
}
