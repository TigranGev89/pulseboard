import Link from "next/link";
import {
  deleteBookmarkAction,
  refreshMetadataAction,
  toggleReadAction,
} from "@/app/actions";
import { AddBookmarkForm } from "@/components/AddBookmarkForm";
import { BookmarkChat } from "@/components/BookmarkChat";
import { ExampleGallery } from "@/components/ExampleGallery";
import { LogoMark } from "@/components/LogoMark";
import { ReadingCoach } from "@/components/ReadingCoach";
import { SiteFooter } from "@/components/SiteFooter";
import { StatStrip } from "@/components/StatStrip";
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
  const [bookmarks, allBookmarks, unread, aiEnabled] = await Promise.all([
    getBookmarks(activeTag),
    getBookmarks("All"),
    getUnreadBookmarks(),
    Promise.resolve(isAiConfigured()),
  ]);
  const advice = await getReadingCoachAdvice(unread);

  return (
    <main className="pb-shell !pt-6">
      <StatStrip
        total={allBookmarks.length}
        unread={unread.length}
        aiEnabled={aiEnabled}
      />

      <header className="pb-fade-up mb-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div>
          <div className="flex items-center gap-3">
            <LogoMark className="h-12 w-12" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--pb-muted)]">
                Personal reading OS
              </p>
              <h1 className="pb-display text-4xl font-bold text-[var(--pb-ink)] sm:text-5xl">
                PulseBoard
              </h1>
            </div>
          </div>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--pb-ink-soft)] sm:text-lg">
            PulseBoard is a personal engineering reading queue. Paste any public
            URL — we pull live title, description, and favicon — then Gemini
            helps summarize, tag, and coach what you should read next.
          </p>

          <ul className="mt-5 grid gap-2 text-sm text-[var(--pb-muted)] sm:grid-cols-3">
            <li className="border-l-2 border-[var(--pb-signal)] pl-3">
              Live page metadata (free fetch)
            </li>
            <li className="border-l-2 border-[var(--pb-signal)] pl-3">
              Gemini coach + PulseBot chat
            </li>
            <li className="border-l-2 border-[var(--pb-signal)] pl-3">
              Track read / unread by tag
            </li>
          </ul>
        </div>

        <aside className="pb-panel p-5">
          <p className="pb-display text-sm font-semibold uppercase tracking-[0.16em] text-[var(--pb-signal-deep)]">
            How it works
          </p>
          <ol className="mt-3 space-y-3 text-sm text-[var(--pb-ink-soft)]">
            <li>
              <span className="font-semibold text-[var(--pb-ink)]">1.</span> Add
              a URL from docs, articles, or repos.
            </li>
            <li>
              <span className="font-semibold text-[var(--pb-ink)]">2.</span> We
              enrich it from the live page (+ optional AI summary).
            </li>
            <li>
              <span className="font-semibold text-[var(--pb-ink)]">3.</span> Ask
              the coach or PulseBot what to study next.
            </li>
          </ol>
        </aside>
      </header>

      <ExampleGallery />

      <div
        className="pb-fade-up mb-8 grid gap-4 lg:grid-cols-2"
        style={{ animationDelay: "80ms" }}
      >
        <ReadingCoach initialAdvice={advice} aiEnabled={aiEnabled} />
        <BookmarkChat aiEnabled={aiEnabled} />
      </div>

      <section className="pb-fade-up" style={{ animationDelay: "140ms" }}>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="pb-display text-2xl font-bold text-[var(--pb-ink)]">
              Capture a signal
            </h2>
            <p className="mt-1 text-sm text-[var(--pb-muted)]">
              URL is enough — title can come from the live page.
            </p>
          </div>
        </div>
        <AddBookmarkForm aiEnabled={aiEnabled} />
      </section>

      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="pb-display text-2xl font-bold text-[var(--pb-ink)]">
            Your queue
          </h2>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--pb-muted)]">
            {bookmarks.length} shown · {unread.length} unread total
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {TAGS.map((item) => {
            const isActive = item === activeTag;
            return (
              <Link
                key={item}
                href={item === "All" ? "/" : `/?tag=${encodeURIComponent(item)}`}
                className={`pb-chip ${isActive ? "pb-chip-active" : "pb-chip-idle"}`}
              >
                {item}
              </Link>
            );
          })}
        </div>

        <ul className="mt-5 space-y-3">
          {bookmarks.length === 0 ? (
            <li className="pb-panel border-dashed p-8 text-sm text-[var(--pb-muted)]">
              Queue is empty for this filter. Paste a public URL above to pull
              live metadata into your board.
            </li>
          ) : (
            bookmarks.map((item) => (
              <li key={item.id} className="pb-panel p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 gap-3">
                    {item.favicon ? (
                      <img
                        src={item.favicon}
                        alt=""
                        width={22}
                        height={22}
                        className="mt-1 h-5 w-5 border border-[var(--pb-line)] bg-white object-contain p-0.5"
                      />
                    ) : (
                      <span className="mt-1 inline-flex h-6 w-6 items-center justify-center border border-[var(--pb-line)] bg-white text-[10px] font-semibold text-[var(--pb-muted)]">
                        PB
                      </span>
                    )}
                    <div className="min-w-0">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`pb-display text-lg font-semibold hover:text-[var(--pb-signal-deep)] ${
                          item.read
                            ? "text-[var(--pb-muted)] line-through"
                            : "text-[var(--pb-ink)]"
                        }`}
                      >
                        {item.title}
                      </a>
                      {item.summary ? (
                        <p className="mt-1 text-sm leading-relaxed text-[var(--pb-ink-soft)]">
                          {item.summary}
                        </p>
                      ) : null}
                      {item.description && item.description !== item.summary ? (
                        <p className="mt-1 text-xs leading-relaxed text-[var(--pb-muted)] line-clamp-2">
                          Live excerpt: {item.description}
                        </p>
                      ) : null}
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--pb-muted)]">
                        <span className="border border-[var(--pb-line)] bg-white px-2 py-0.5 font-semibold text-[var(--pb-ink-soft)]">
                          {item.tag}
                        </span>
                        {item.siteName ? <span>{item.siteName}</span> : null}
                        <span>{item.createdAt}</span>
                        <span>{item.read ? "Read" : "Unread"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <form action={toggleReadAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <button type="submit" className="pb-btn-ghost">
                        {item.read ? "Mark unread" : "Mark read"}
                      </button>
                    </form>
                    <form action={refreshMetadataAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="url" value={item.url} />
                      <input type="hidden" name="tag" value={item.tag} />
                      <button type="submit" className="pb-btn-ghost">
                        Refresh live
                      </button>
                    </form>
                    <form action={deleteBookmarkAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <button type="submit" className="pb-btn-danger">
                        Delete
                      </button>
                    </form>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </section>

      <SiteFooter />
    </main>
  );
}
