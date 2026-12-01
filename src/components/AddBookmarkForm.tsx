'use client';

import { useActionState } from 'react';
import { createBookmarkAction, type FormState } from '@/app/actions';

const initialState: FormState = {};

export function AddBookmarkForm() {
  const [state, formAction, isPending] = useActionState(
    createBookmarkAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="grid gap-3 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm sm:grid-cols-4"
    >
      <input
        type="text"
        name="title"
        placeholder="Resource title"
        required
        className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
      />
      <input
        type="url"
        name="url"
        placeholder="https://example.com"
        required
        className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
      />
      <select
        name="tag"
        defaultValue="Next.js"
        className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
      >
        <option value="Next.js">Next.js</option>
        <option value="TypeScript">TypeScript</option>
        <option value="System Design">System Design</option>
        <option value="Tools">Tools</option>
      </select>
      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
      >
        {isPending ? 'Saving...' : 'Add Bookmark'}
      </button>

      {state.error && (
        <p className="text-sm text-red-600 sm:col-span-4">{state.error}</p>
      )}
    </form>
  );
}
