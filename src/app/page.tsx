import Link from "next/link";
import { getBookmarks, type Bookmark } from "@/lib/bookmarks";
import { toggleReadAction } from "@/app/actions";
import { AddBookmarkForm } from "@/components/AddBookmarkForm";

export const dynamic = "force-dynamic";

const TAGS = ["All", "Next.js", "TypeScript", "System Design", "Tools"];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await searchParams;
  const activeTag = tag && TAGS.includes(tag) ? tag : "All";
  const bookmarks: Bookmark[] = await getBookmarks(activeTag);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Portfolio Project
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-neutral-900">
          PulseBoard
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Curated engineering links built with Next.js App Router and Server Actions.
        </p>
      </div>

      <AddBookmarkForm />

      <div className="mt-6 flex flex-wrap gap-2">
        {TAGS.map((item) => {
          const isActive = item === activeTag;
          return (
            <Link
              key={item}
              href={item === "All" ? "/" : `/?tag=${encodeURIComponent(item)}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                isActive
                  ? "bg-neutral-900 text-white"
                  : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
              }`}
            >
              {item}
            </Link>
          );
        })}
      </div>

      <ul className="mt-6 space-y-3">
        {bookmarks.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-4"
          >
            <div className="min-w-0">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-medium hover:underline ${
                  item.read ? "text-neutral-400 line-through" : "text-neutral-900"
                }`}
              >
                {item.title}
              </a>
              <div className="mt-1 flex items-center gap-2 text-xs text-neutral-500">
                <span className="rounded bg-neutral-100 px-2 py-0.5 font-medium text-neutral-700">
                  {item.tag}
                </span>
                <span>{item.createdAt}</span>
              </div>
            </div>

            <form action={toggleReadAction}>
              <input type="hidden" name="id" value={item.id} />
              <button
                type="submit"
                className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                {item.read ? "Mark unread" : "Mark read"}
              </button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
