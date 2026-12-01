"use server";

import { revalidatePath } from "next/cache";
import { createBookmark, toggleBookmarkRead } from "@/lib/bookmarks";

export async function addBookmarkAction(formData: FormData): Promise<void> {
  const title = String(formData.get("title") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const tag = String(formData.get("tag") ?? "Tools").trim();

  if (!title || !url) {
    return;
  }

  await createBookmark({ title, url, tag });
  revalidatePath("/");
}

export async function toggleReadAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    return;
  }

  await toggleBookmarkRead(id);
  revalidatePath("/");
}
