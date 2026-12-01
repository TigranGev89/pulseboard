import { addBookmarkAction } from "@/app/actions";

const TAG_OPTIONS = ["Next.js", "TypeScript", "System Design", "Tools"];

export function AddBookmarkForm() {
  return (
    <form
      action={addBookmarkAction}
      className="grid gap-3 rounded-xl border border-neutral-200 bg-white p-4 sm:grid-cols-4"
    >
      <input
        type="text"
        name="title"
        required
        placeholder="Bookmark title"
        className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
      />
      <input
        type="text"
        name="url"
        required
        placeholder="https://example.com"
        className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
      />
      <select
        name="tag"
        defaultValue="Next.js"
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
        className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
      >
        Add Bookmark
      </button>
    </form>
  );
}
