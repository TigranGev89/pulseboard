import { promises as fs } from "fs";
import path from "path";
import { TAG_OPTIONS, type TagOption } from "@/lib/constants";
import { normalizeUrl } from "@/lib/metadata";

export type Bookmark = {
  id: string;
  title: string;
  url: string;
  tag: string;
  read: boolean;
  summary: string;
  description: string;
  favicon: string;
  siteName: string;
  createdAt: string;
};

const globalStore = globalThis as typeof globalThis & {
  __pulseboardBookmarks?: Bookmark[];
  __pulseboardWriteQueue?: Promise<void>;
};

function dataPath(): string {
  // Vercel filesystem is read-only except /tmp; local/dev uses ./data
  if (process.env.VERCEL) {
    return path.join("/tmp", "pulseboard-bookmarks.json");
  }
  return path.join(process.cwd(), "data", "bookmarks.json");
}

async function readFromDisk(): Promise<Bookmark[] | null> {
  try {
    const raw = await fs.readFile(dataPath(), "utf8");
    const parsed = JSON.parse(raw) as Bookmark[];
    if (!Array.isArray(parsed)) return null;
    return parsed.map((item) => ({
      id: String(item.id),
      title: item.title ?? "",
      url: item.url ?? "",
      tag: item.tag ?? "Tools",
      summary: item.summary ?? "",
      description: item.description ?? "",
      favicon: item.favicon ?? "",
      siteName: item.siteName ?? "",
      read: Boolean(item.read),
      createdAt: item.createdAt ?? new Date().toISOString().slice(0, 10),
    }));
  } catch {
    return null;
  }
}

async function ensureStore(): Promise<Bookmark[]> {
  if (globalStore.__pulseboardBookmarks) {
    return globalStore.__pulseboardBookmarks;
  }

  const items = await readFromDisk();
  // No hardcoded seed — empty until the user adds real URLs.
  globalStore.__pulseboardBookmarks = items ? [...items] : [];
  return globalStore.__pulseboardBookmarks;
}

async function persist(items: Bookmark[]): Promise<void> {
  const previous = globalStore.__pulseboardWriteQueue ?? Promise.resolve();
  const next = previous.then(async () => {
    await fs.mkdir(path.dirname(dataPath()), { recursive: true });
    await fs.writeFile(dataPath(), JSON.stringify(items, null, 2), "utf8");
  });
  globalStore.__pulseboardWriteQueue = next.catch(() => undefined);
  await next;
}

export async function getBookmarks(tag = "All"): Promise<Bookmark[]> {
  const items = await ensureStore();
  if (!tag || tag === "All") {
    return [...items];
  }
  return items.filter((item) => item.tag === tag);
}

export async function getUnreadBookmarks(): Promise<Bookmark[]> {
  const items = await ensureStore();
  return items.filter((item) => !item.read);
}

export async function hasBookmarkUrl(url: string): Promise<boolean> {
  const items = await ensureStore();
  const normalized = normalizeUrl(url);
  return items.some((item) => item.url === normalized);
}

export async function createBookmark(input: {
  title: string;
  url: string;
  tag: string;
  summary?: string;
  description?: string;
  favicon?: string;
  siteName?: string;
}): Promise<Bookmark> {
  const items = await ensureStore();
  const bookmark: Bookmark = {
    id: String(Date.now()),
    title: input.title.trim(),
    url: normalizeUrl(input.url),
    tag: TAG_OPTIONS.includes(input.tag as TagOption) ? input.tag : "Tools",
    read: false,
    summary: (input.summary ?? "").trim(),
    description: (input.description ?? "").trim(),
    favicon: (input.favicon ?? "").trim(),
    siteName: (input.siteName ?? "").trim(),
    createdAt: new Date().toISOString().slice(0, 10),
  };

  items.unshift(bookmark);
  await persist(items);
  return bookmark;
}

export async function toggleBookmarkRead(id: string): Promise<void> {
  const items = await ensureStore();
  const target = items.find((item) => item.id === id);
  if (!target) return;
  target.read = !target.read;
  await persist(items);
}

export async function deleteBookmark(id: string): Promise<void> {
  const items = await ensureStore();
  const next = items.filter((item) => item.id !== id);
  globalStore.__pulseboardBookmarks = next;
  await persist(next);
}

export async function refreshBookmarkMetadata(
  id: string,
  meta: {
    title?: string;
    description?: string;
    favicon?: string;
    siteName?: string;
    summary?: string;
    tag?: string;
  },
): Promise<void> {
  const items = await ensureStore();
  const target = items.find((item) => item.id === id);
  if (!target) return;

  if (meta.title) target.title = meta.title.trim();
  if (typeof meta.description === "string") {
    target.description = meta.description.trim();
  }
  if (typeof meta.favicon === "string") target.favicon = meta.favicon.trim();
  if (typeof meta.siteName === "string") target.siteName = meta.siteName.trim();
  if (typeof meta.summary === "string") target.summary = meta.summary.trim();
  if (meta.tag && TAG_OPTIONS.includes(meta.tag as TagOption)) {
    target.tag = meta.tag;
  }

  await persist(items);
}
