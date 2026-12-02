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
    <form
      action={formAction}
      className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4"
    >
      <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr_auto_auto]">
        <input
          type="url"
          name="url"
          required
          placeholder="https://example.com/article"
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
        />
        <input
          type="text"
          name="title"
          placeholder="Title (optional — auto from live page)"
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
        />
        <select
          name="tag"
          defaultValue="Tools"
          className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
        >
          {TAG_OPTIONS.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
        >
          {pending ? "Fetching…" : "Add URL"}
        </button>
      </div>

      <p className="text-xs text-neutral-500">
        On save we fetch the live page (title, description, favicon) for free —
        no hardcoded bookmark data and no paid metadata API.
      </p>

      <label className="flex items-start gap-2 text-sm text-neutral-700">
        <input
          type="checkbox"
          name="useAi"
          defaultChecked={aiEnabled}
          className="mt-0.5"
        />
        <span>
          AI enrich on save
          <span className="block text-xs text-neutral-500">
            {aiEnabled
              ? "Gemini summarizes using the live page metadata."
              : "Add GEMINI_API_KEY in .env.local for AI. Live page fetch still works without it."}
          </span>
        </span>
      </label>

      {state.message ? (
        <p
          className={`text-xs ${
            state.ok ? "text-emerald-700" : "text-red-600"
          }`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
