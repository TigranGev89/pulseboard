"use client";

import { useActionState } from "react";
import {
  addBookmarkAction,
  type ActionState,
} from "@/app/actions";
import { TAG_OPTIONS } from "@/lib/constants";

const initialState: ActionState = { ok: true, message: "" };

export function AddBookmarkForm({ aiEnabled }: { aiEnabled: boolean }) {
  const [state, formAction, pending] = useActionState(
    addBookmarkAction,
    initialState,
  );

  return (
    <form action={formAction} className="pb-panel space-y-4 p-4 sm:p-5">
      <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr_auto_auto]">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--pb-muted)]">
            URL
          </span>
          <input
            type="url"
            name="url"
            required
            autoComplete="off"
            placeholder="https://docs.example.com/guide"
            className="pb-field"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--pb-muted)]">
            Title (optional)
          </span>
          <input
            type="text"
            name="title"
            autoComplete="off"
            placeholder="Leave blank to use live page title"
            className="pb-field"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--pb-muted)]">
            Tag
          </span>
          <select name="tag" defaultValue="Tools" className="pb-field">
            {TAG_OPTIONS.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={pending}
            className="pb-btn-signal w-full lg:w-auto"
          >
            {pending ? "Fetching…" : "Add URL"}
          </button>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-[var(--pb-muted)]">
        On save we fetch the live page (title, description, favicon). No paid
        metadata API and no hardcoded catalog.
      </p>

      <label className="flex items-start gap-2.5 text-sm text-[var(--pb-ink-soft)]">
        <input
          type="checkbox"
          name="useAi"
          defaultChecked={aiEnabled}
          className="mt-1 h-4 w-4 border border-[var(--pb-line)] accent-[var(--pb-signal)]"
        />
        <span>
          AI enrich on save
          <span className="mt-0.5 block text-xs text-[var(--pb-muted)]">
            {aiEnabled
              ? "Gemini summarizes using the live page metadata."
              : "Set GEMINI_API_KEY for AI. Live page fetch still works without it."}
          </span>
        </span>
      </label>

      {state.message ? (
        <p
          className={`text-xs font-medium ${
            state.ok ? "text-[var(--pb-ok)]" : "text-[var(--pb-danger)]"
          }`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
