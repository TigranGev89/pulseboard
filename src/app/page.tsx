import Link from "next/link";
import {
  deleteBookmarkAction,
  refreshMetadataAction,
  toggleReadAction,
} from "@/app/actions";
import { AddBookmarkForm } from "@/components/AddBookmarkForm";
import { BookmarkChat } from "@/components/BookmarkChat";
import { ReadingCoach } from "@/components/ReadingCoach";
import { getReadingCoachAdvice, isAiConfigured } from "@/lib/ai";
import { getBookmarks, getUnreadBookmarks } from "@/lib/bookmarks";
import { TAGS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await searchParams;
  const activeTag = tag && TAGS.includes(tag as (typeof TAGS)[number]) ? tag : "All";
  const [bookmarks, unread, aiEnabled] = await Promise.all([
    getBookmarks(activeTag),
    getUnreadBookmarks(),
    Promise.resolve(isAiConfigured()),
  ]);
  const advice = await getReadingCoachAdvice(unread);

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
          Live URL metadata + free-tier Gemini coaching — no hardcoded bookmark
          catalog.
        </p>
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <ReadingCoach initialAdvice={advice} aiEnabled={aiEnabled} />
        <BookmarkChat aiEnabled={aiEnabled} />
      </div>

      <AddBookmarkForm aiEnabled={aiEnabled} />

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
        {bookmarks.length === 0 ? (
          <li className="rounded-xl border border-dashed border-neutral-300 bg-white p-6 text-sm text-neutral-500">
            Queue is empty. Paste any public URL above — we fetch the live page
            title, description, and favicon.
          </li>
        ) : (
          bookmarks.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-neutral-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 gap-3">
                  {item.favicon ? (
                    <img
                      src={item.favicon}
                      alt=""
                      width={20}
                      height={20}
                      className="mt-1 h-5 w-5 rounded-sm bg-neutral-100 object-contain"
                    />
                  ) : (
                    <span className="mt-1 inline-flex h-5 w-5 items-center justify-center rounded-sm bg-neutral-100 text-[10px] text-neutral-500">
                      URL
                    </span>
                  )}
                  <div className="min-w-0">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`font-medium hover:underline ${
                        item.read
                          ? "text-neutral-400 line-through"
                          : "text-neutral-900"
                      }`}
                    >
                      {item.title}
                    </a>
                    {item.summary ? (
                      <p className="mt-1 text-sm text-neutral-600">
                        {item.summary}
                      </p>
                    ) : null}
                    {item.description && item.description !== item.summary ? (
                      <p className="mt-1 text-xs text-neutral-500 line-clamp-2">
                        Live excerpt: {item.description}
                      </p>
                    ) : null}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                      <span className="rounded bg-neutral-100 px-2 py-0.5 font-medium text-neutral-700">
                        {item.tag}
                      </span>
                      {item.siteName ? <span>{item.siteName}</span> : null}
                      <span>{item.createdAt}</span>
                      {item.read ? <span>Read</span> : <span>Unread</span>}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                  <form action={toggleReadAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <button
                      type="submit"
                      className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                    >
                      {item.read ? "Mark unread" : "Mark read"}
                    </button>
                  </form>
                  <form action={refreshMetadataAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="url" value={item.url} />
                    <input type="hidden" name="tag" value={item.tag} />
                    <button
                      type="submit"
                      className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                    >
                      Refresh live
                    </button>
                  </form>
                  <form action={deleteBookmarkAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <button
                      type="submit"
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            </li>
          ))
        )}
      </ul>
    </main>
  );
}
