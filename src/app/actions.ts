'use server';

import { revalidatePath } from 'next/cache';
import {
  addBookmarkRecord,
  toggleBookmarkRead,
  type Bookmark,
} from '@/lib/bookmarks';

export type FormState = {
  error?: string;
};

export async function createBookmarkAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const title = String(formData.get('title') ?? '').trim();
  const rawUrl = String(formData.get('url') ?? '').trim();
  const tag = String(formData.get('tag') ?? 'Next.js') as Bookmark['tag'];

  if (!title || !rawUrl) {
    return { error: 'Please provide both a title and a URL.' };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    return { error: 'Enter a valid URL starting with https:// or http://.' };
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    return { error: 'Only HTTP and HTTPS URLs are allowed.' };
  }

  addBookmarkRecord({
    title,
    url: parsedUrl.toString(),
    tag,
  });

  revalidatePath('/');
  return {};
}

export async function toggleReadAction(formData: FormData): Promise<void> {
  const id = String(formData.get('id') ?? '');
  if (!id) return;

  toggleBookmarkRead(id);
  revalidatePath('/');
}
