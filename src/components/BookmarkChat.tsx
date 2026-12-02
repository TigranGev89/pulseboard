"use client";

import { useState, useTransition } from "react";
import { chatAction } from "@/app/actions";
import type { ChatMessage } from "@/lib/ai";

const STARTERS = [
  "What should I read first and why?",
  "Summarize my unread queue by tag.",
  "Build me a 3-day study plan from my bookmarks.",
];

export function BookmarkChat({ aiEnabled }: { aiEnabled: boolean }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function send(question: string) {
    const trimmed = question.trim();
    if (!trimmed || pending) return;

    setMessages((current) => [...current, { role: "user", content: trimmed }]);
    setInput("");
    setError("");

    startTransition(async () => {
      const result = await chatAction(trimmed, messages);
      if (!result.ok || !result.reply) {
        setError(result.message);
        return;
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", content: result.reply as string },
      ]);
    });
  }

  return (
    <section className="pb-panel flex flex-col p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--pb-muted)]">
            PulseBot
          </p>
          <h2 className="pb-display mt-1 text-xl font-bold text-[var(--pb-ink)]">
            Chat about your queue
          </h2>
          <p className="mt-1 text-sm text-[var(--pb-muted)]">
            Live Gemini answers grounded in your current bookmarks.
          </p>
        </div>
        <span
          className={`border px-2.5 py-1 text-xs font-semibold tracking-wide ${
            aiEnabled
              ? "border-[var(--pb-ok)]/30 bg-[var(--pb-ok)]/10 text-[var(--pb-ok)]"
              : "border-amber-700/20 bg-amber-50 text-amber-900"
          }`}
        >
          {aiEnabled ? "Gemini connected" : "API key required"}
        </span>
      </div>

      {!aiEnabled ? (
        <div className="mt-4 border border-amber-700/20 bg-amber-50 p-3 text-sm text-amber-950">
          Add <code className="bg-white px-1">GEMINI_API_KEY</code> locally or in
          Vercel env, then redeploy/restart. Chat stays off until then — no fake
          answers.
        </div>
      ) : null}

      <div className="mt-4 max-h-72 flex-1 space-y-3 overflow-y-auto border border-[var(--pb-line)] bg-[var(--pb-mist)]/60 p-3">
        {messages.length === 0 ? (
          <p className="text-sm text-[var(--pb-muted)]">
            Ask anything about your queue. Try a starter below.
          </p>
        ) : (
          messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`px-3 py-2 text-sm whitespace-pre-wrap ${
                message.role === "user"
                  ? "ml-6 bg-[var(--pb-ink)] text-white"
                  : "mr-6 border border-[var(--pb-line)] bg-white text-[var(--pb-ink-soft)]"
              }`}
            >
              {message.content}
            </div>
          ))
        )}
        {pending ? (
          <p className="text-xs text-[var(--pb-muted)]">Gemini is thinking…</p>
        ) : null}
      </div>

      {error ? (
        <p className="mt-2 text-xs font-medium text-[var(--pb-danger)]">{error}</p>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-2">
        {STARTERS.map((starter) => (
          <button
            key={starter}
            type="button"
            disabled={!aiEnabled || pending}
            onClick={() => send(starter)}
            className="pb-chip pb-chip-idle disabled:opacity-45"
          >
            {starter}
          </button>
        ))}
      </div>

      <form
        className="mt-3 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          disabled={!aiEnabled || pending}
          autoComplete="off"
          placeholder={
            aiEnabled ? "Ask about your bookmarks…" : "Set GEMINI_API_KEY to chat"
          }
          className="pb-field min-w-0 flex-1"
        />
        <button
          type="submit"
          disabled={!aiEnabled || pending || !input.trim()}
          className="pb-btn-primary"
        >
          Send
        </button>
      </form>
    </section>
  );
}
