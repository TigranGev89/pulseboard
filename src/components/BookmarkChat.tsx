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

    const nextHistory = [...messages, { role: "user" as const, content: trimmed }];
    setMessages(nextHistory);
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
    <section className="rounded-xl border border-neutral-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            PulseBot
          </p>
          <h2 className="mt-1 text-lg font-semibold text-neutral-900">
            Chat about your reading queue
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Live Gemini answers grounded in your current bookmarks — not hardcoded replies.
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            aiEnabled
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-800"
          }`}
        >
          {aiEnabled ? "Gemini connected" : "API key required"}
        </span>
      </div>

      {!aiEnabled ? (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Create a free key at{" "}
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline"
          >
            Google AI Studio
          </a>
          , add <code className="rounded bg-white px-1">GEMINI_API_KEY</code> to{" "}
          <code className="rounded bg-white px-1">.env.local</code>, restart{" "}
          <code className="rounded bg-white px-1">npm run dev</code>. Chat stays
          disabled until then — no fake answers.
        </div>
      ) : null}

      <div className="mt-4 max-h-80 space-y-3 overflow-y-auto rounded-lg bg-neutral-50 p-3">
        {messages.length === 0 ? (
          <p className="text-sm text-neutral-500">
            Ask anything about your queue. Try a starter below.
          </p>
        ) : (
          messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
                message.role === "user"
                  ? "ml-8 bg-neutral-900 text-white"
                  : "mr-8 bg-white text-neutral-800 border border-neutral-200"
              }`}
            >
              {message.content}
            </div>
          ))
        )}
        {pending ? (
          <p className="text-xs text-neutral-500">Gemini is thinking…</p>
        ) : null}
      </div>

      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}

      <div className="mt-3 flex flex-wrap gap-2">
        {STARTERS.map((starter) => (
          <button
            key={starter}
            type="button"
            disabled={!aiEnabled || pending}
            onClick={() => send(starter)}
            className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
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
          placeholder={
            aiEnabled
              ? "Ask about your bookmarks…"
              : "Set GEMINI_API_KEY to chat"
          }
          className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 disabled:bg-neutral-100"
        />
        <button
          type="submit"
          disabled={!aiEnabled || pending || !input.trim()}
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </section>
  );
}
