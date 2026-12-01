export type Bookmark = {
  id: string;
  title: string;
  url: string;
  tag: string;
  read: boolean;
  createdAt: string;
};

const globalForBookmarks = globalThis as typeof globalThis & {
  __pulseboardBookmarks?: Bookmark[];
};

const initialBookmarks: Bookmark[] = [
  {
    id: "1",
    title: "Next.js App Router Documentation",
    url: "https://nextjs.org/docs/app",
    tag: "Next.js",
    read: false,
    createdAt: "2026-12-01",
  },
  {
    id: "2",
    title: "TypeScript Handbook",
    url: "https://www.typescriptlang.org/docs/handbook/intro.html",
    tag: "TypeScript",
    read: true,
    createdAt: "2026-12-01",
  },
  {
    id: "3",
    title: "System Design Primer",
    url: "https://github.com/donnemartin/system-design-primer",
    tag: "System Design",
    read: false,
    createdAt: "2026-12-01",
  },
];

function getStore(): Bookmark[] {
  if (!globalForBookmarks.__pulseboardBookmarks) {
    globalForBookmarks.__pulseboardBookmarks = [...initialBookmarks];
  }
  return globalForBookmarks.__pulseboardBookmarks;
}

export async function getBookmarks(tag = "All"): Promise<Bookmark[]> {
  const items = getStore();
  if (!tag || tag === "All") {
    return items;
  }
  return items.filter((item) => item.tag === tag);
}

export async function createBookmark(input: {
  title: string;
  url: string;
  tag: string;
}): Promise<void> {
  const items = getStore();
  const normalizedUrl =
    input.url.startsWith("http://") || input.url.startsWith("https://")
      ? input.url
      : `https://${input.url}`;

  items.unshift({
    id: String(Date.now()),
    title: input.title.trim(),
    url: normalizedUrl.trim(),
    tag: input.tag || "Tools",
    read: false,
    createdAt: new Date().toISOString().slice(0, 10),
  });
}

export async function toggleBookmarkRead(id: string): Promise<void> {
  const items = getStore();
  const target = items.find((item) => item.id === id);
  if (target) {
    target.read = !target.read;
  }
}
