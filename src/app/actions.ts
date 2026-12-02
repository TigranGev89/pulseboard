"use server";

import { revalidatePath } from "next/cache";
import {
  createBookmark,
  deleteBookmark,
  getBookmarks,
  getUnreadBookmarks,
  hasBookmarkUrl,
  refreshBookmarkMetadata,
  toggleBookmarkRead,
} from "@/lib/bookmarks";
import {
  chatAboutBookmarks,
  enrichBookmarkWithAi,
  getReadingCoachAdvice,
  isAiConfigured,
  type ChatMessage,
  type ChatResult,
  type ReadingCoachResult,
} from "@/lib/ai";
import { EXAMPLE_LINKS } from "@/lib/examples";
import { fetchPageMetadata } from "@/lib/metadata";

export type ActionState = {
  ok: boolean;
  message: string;
};

export async function addBookmarkAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const manualTitle = String(formData.get("title") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const tag = String(formData.get("tag") ?? "Tools").trim();
  const useAi = String(formData.get("useAi") ?? "") === "on";

  if (!url) {
    return { ok: false, message: "URL is required." };
  }

  const live = await fetchPageMetadata(url);
  const title = manualTitle || live.title;

  let summary = live.description;
  let resolvedTag = tag;

  if (useAi) {
    const enrichment = await enrichBookmarkWithAi({
      title,
      url,
      tag,
      description: live.description,
      siteName: live.siteName,
    });
    summary = enrichment.summary;
    resolvedTag = enrichment.tag;
  } else if (!summary) {
    summary = `Saved from ${live.siteName || "the web"}.`;
  }

  await createBookmark({
    title,
    url,
    tag: resolvedTag,
    summary,
    description: live.description,
    favicon: live.favicon,
    siteName: live.siteName,
  });

  revalidatePath("/");

  const liveNote =
    live.source === "live"
      ? "Live page title/description fetched."
      : "Could not reach the page — saved with URL fallback.";

  return {
    ok: true,
    message: useAi
      ? isAiConfigured()
        ? `${liveNote} AI summary applied.`
        : `${liveNote} Set GEMINI_API_KEY for AI enrichment.`
      : liveNote,
  };
}

export async function toggleReadAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;

  await toggleBookmarkRead(id);
  revalidatePath("/");
}

export async function deleteBookmarkAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;

  await deleteBookmark(id);
  revalidatePath("/");
}

export async function refreshMetadataAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const tag = String(formData.get("tag") ?? "").trim();
  if (!id || !url) return;

  const live = await fetchPageMetadata(url);
  let summary = live.description;
  let resolvedTag = tag;

  if (isAiConfigured()) {
    const enrichment = await enrichBookmarkWithAi({
      title: live.title,
      url,
      tag,
      description: live.description,
      siteName: live.siteName,
    });
    summary = enrichment.summary;
    resolvedTag = enrichment.tag;
  }

  await refreshBookmarkMetadata(id, {
    title: live.title,
    description: live.description,
    favicon: live.favicon,
    siteName: live.siteName,
    summary,
    tag: resolvedTag,
  });

  revalidatePath("/");
}

export async function getCoachAdviceAction(): Promise<{
  ok: boolean;
  message: string;
  advice: ReadingCoachResult | null;
  aiEnabled: boolean;
}> {
  const unread = await getUnreadBookmarks();
  const advice = await getReadingCoachAdvice(unread);

  return {
    ok: true,
    message: isAiConfigured()
      ? "Coach updated with Gemini."
      : "Coach used local heuristics. Add a free GEMINI_API_KEY for smarter advice.",
    advice,
    aiEnabled: isAiConfigured(),
  };
}

export async function chatAction(
  question: string,
  history: ChatMessage[],
): Promise<ChatResult> {
  const bookmarks = await getBookmarks("All");
  return chatAboutBookmarks({ question, history, bookmarks });
}

export async function loadExampleBookmarksAction(): Promise<ActionState> {
  let added = 0;

  for (const example of EXAMPLE_LINKS) {
    if (await hasBookmarkUrl(example.url)) {
      continue;
    }

    const live = await fetchPageMetadata(example.url);
    let summary = live.description || example.blurb;
    let tag = example.tag;

    if (isAiConfigured()) {
      const enrichment = await enrichBookmarkWithAi({
        title: live.title,
        url: example.url,
        tag: example.tag,
        description: live.description || example.blurb,
        siteName: live.siteName,
      });
      summary = enrichment.summary;
      tag = enrichment.tag as typeof example.tag;
    }

    await createBookmark({
      title: live.title || example.url,
      url: example.url,
      tag,
      summary,
      description: live.description || example.blurb,
      favicon: live.favicon,
      siteName: live.siteName,
    });
    added += 1;
  }

  revalidatePath("/");

  if (added === 0) {
    return {
      ok: true,
      message: "Demo links are already in your queue.",
    };
  }

  return {
    ok: true,
    message: `Loaded ${added} live demo link${added === 1 ? "" : "s"} into your queue.`,
  };
}

export async function addExampleLinkAction(formData: FormData): Promise<void> {
  const url = String(formData.get("url") ?? "").trim();
  const tag = String(formData.get("tag") ?? "Tools").trim();
  const blurb = String(formData.get("blurb") ?? "").trim();
  if (!url) return;

  if (await hasBookmarkUrl(url)) {
    revalidatePath("/");
    return;
  }

  const live = await fetchPageMetadata(url);
  let summary = live.description || blurb;
  let resolvedTag = tag;

  if (isAiConfigured()) {
    const enrichment = await enrichBookmarkWithAi({
      title: live.title,
      url,
      tag,
      description: live.description || blurb,
      siteName: live.siteName,
    });
    summary = enrichment.summary;
    resolvedTag = enrichment.tag;
  }

  await createBookmark({
    title: live.title || url,
    url,
    tag: resolvedTag,
    summary,
    description: live.description || blurb,
    favicon: live.favicon,
    siteName: live.siteName,
  });

  revalidatePath("/");
}
