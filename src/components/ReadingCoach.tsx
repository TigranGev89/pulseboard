"use client";

import { useState, useTransition } from "react";
import {
  getCoachAdviceAction,
} from "@/app/actions";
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
    <section className="rounded-xl border border-neutral-200 bg-gradient-to-br from-neutral-900 to-neutral-800 p-5 text-white">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
            AI Reading Coach
          </p>
          <h2 className="mt-1 text-lg font-semibold">What should you read next?</h2>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={pending}
          className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15 disabled:opacity-60"
        >
          {pending ? "Thinking…" : "Ask AI"}
        </button>
      </div>

      <div className="mt-4 space-y-2">
        <p className="text-base font-medium">{advice.recommendation}</p>
        <p className="text-sm text-neutral-300">{advice.reason}</p>
        <p className="text-sm text-neutral-200">
          <span className="font-medium text-white">Focus:</span> {advice.focus}
        </p>
      </div>

      <p className="mt-4 text-xs text-neutral-400">{message}</p>
    </section>
  );
}
