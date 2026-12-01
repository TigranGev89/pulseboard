export type Bookmark = {
  id: string;
  title: string;
  url: string;
  tag: 'Next.js' | 'TypeScript' | 'System Design' | 'Tools';
  read: boolean;
  createdAt: string;
};

const initialBookmarks: Bookmark[] = [
  {
    id: '1',
    title: 'Next.js App Router Docs',
    url: 'https://nextjs.org/docs/app',
    tag: 'Next.js',
    read: false,
    createdAt: '2026-12-01',
  },
  {
    id: '2',
    title: 'TypeScript Handbook',
    url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
    tag: 'TypeScript',
    read: true,
    createdAt: '2026-12-01',
  },
];

const globalForStore = globalThis as unknown as { __bookmarks?: Bookmark[] };
const store = (globalForStore.__bookmarks ??= [...initialBookmarks]);

export async function getBookmarks(tag?: string): Promise<Bookmark[]> {
  if (!tag || tag === 'All') {
    return [...store];
  }
  return store.filter((item) => item.tag === tag);
}

export function addBookmarkRecord(input: {
  title: string;
  url: string;
  tag: Bookmark['tag'];
}): Bookmark {
  const newItem: Bookmark = {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    url: input.url.trim(),
    tag: input.tag,
    read: false,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  store.unshift(newItem);
  return newItem;
}

export function toggleBookmarkRead(id: string): void {
  const item = store.find((b) => b.id === id);
  if (item) {
    item.read = !item.read;
  }
}
