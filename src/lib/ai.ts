import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Bookmark } from "@/lib/bookmarks";
import { TAG_OPTIONS, type TagOption } from "@/lib/constants";

export type AiEnrichment = {
  summary: string;
  tag: string;
};

export type ReadingCoachResult = {
  recommendation: string;
  reason: string;
  focus: string;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type ChatResult = {
  ok: boolean;
  message: string;
  reply: string | null;
};

/** Prefer Flash-Lite first — usually freer capacity than 3.8 Flash. */
const DEFAULT_MODEL_CANDIDATES = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-2.5-flash-lite",
] as const;

function getApiKey(): string | null {
  return process.env.GEMINI_API_KEY?.trim() || null;
}

function modelCandidates(): string[] {
  const preferred = process.env.GEMINI_MODEL?.trim();
  const list = preferred
    ? [preferred, ...DEFAULT_MODEL_CANDIDATES.filter((item) => item !== preferred)]
    : [...DEFAULT_MODEL_CANDIDATES];
  return [...new Set(list)];
}

function isRetryableModelError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes("[503") ||
    message.includes("[429") ||
    message.includes("high demand") ||
    message.includes("RESOURCE_EXHAUSTED") ||
    message.includes("404 Not Found") ||
    message.includes("no longer available")
  );
}

async function generateText(prompt: string): Promise<{
  text: string;
  model: string;
}> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const candidates = modelCandidates();
  let lastError: unknown;

  for (const modelName of candidates) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      if (!text) {
        throw new Error(`Empty response from ${modelName}`);
      }
      return { text, model: modelName };
    } catch (error) {
      lastError = error;
      if (!isRetryableModelError(error)) {
        throw error;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("All Gemini model candidates failed");
}

function extractJsonObject(text: string): Record<string, unknown> | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    return null;
  }

  try {
    return JSON.parse(text.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function fallbackEnrichment(title: string, preferredTag?: string): AiEnrichment {
  const tag =
    preferredTag && TAG_OPTIONS.includes(preferredTag as TagOption)
      ? preferredTag
      : "Tools";

  return {
    tag,
    summary: `Saved for later: ${title.trim() || "engineering resource"}.`,
  };
}

export function isAiConfigured(): boolean {
  return Boolean(getApiKey());
}

export async function enrichBookmarkWithAi(input: {
  title: string;
  url: string;
  tag?: string;
  description?: string;
  siteName?: string;
}): Promise<AiEnrichment> {
  if (!getApiKey()) {
    return fallbackEnrichment(input.title, input.tag);
  }

  try {
    const prompt = [
      "You help engineers triage reading bookmarks.",
      "Use the LIVE page metadata below. Do not invent facts that contradict it.",
      "Return ONLY compact JSON with keys summary and tag.",
      `summary: one sentence (max 160 chars) explaining why this link is useful.`,
      `tag: exactly one of ${TAG_OPTIONS.join(", ")}.`,
      `Title: ${input.title}`,
      `URL: ${input.url}`,
      input.siteName ? `Site: ${input.siteName}` : "",
      input.description
        ? `Live page description: ${input.description}`
        : "Live page description: (none extracted)",
      input.tag ? `User preferred tag (override only if clearly wrong): ${input.tag}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const { text } = await generateText(prompt);
    const json = extractJsonObject(text);

    const summary =
      typeof json?.summary === "string" && json.summary.trim()
        ? json.summary.trim().slice(0, 220)
        : fallbackEnrichment(input.title, input.tag).summary;

    const tag =
      typeof json?.tag === "string" &&
      TAG_OPTIONS.includes(json.tag as TagOption)
        ? json.tag
        : input.tag && TAG_OPTIONS.includes(input.tag as TagOption)
          ? input.tag
          : "Tools";

    return { summary, tag };
  } catch {
    return fallbackEnrichment(input.title, input.tag);
  }
}

export async function getReadingCoachAdvice(
  bookmarks: Bookmark[],
): Promise<ReadingCoachResult> {
  const unread = bookmarks.filter((item) => !item.read);

  if (unread.length === 0) {
    return {
      recommendation: "Your queue is clear",
      reason: "Mark new links unread when you save them, then ask the coach again.",
      focus: "Add the next article you want to learn from.",
    };
  }

  const localFallback: ReadingCoachResult = {
    recommendation: unread[0].title,
    reason:
      unread[0].summary ||
      "Oldest unread item in your queue — good default when AI is offline.",
    focus: `Start with the ${unread[0].tag} bookmark at the top of your list.`,
  };

  if (!getApiKey()) {
    return {
      ...localFallback,
      reason: `${localFallback.reason} Add a free GEMINI_API_KEY for smarter coaching.`,
    };
  }

  try {
    const catalog = unread
      .slice(0, 12)
      .map(
        (item, index) =>
          `${index + 1}. [${item.tag}] ${item.title} — ${item.summary || item.description || "no summary"} (${item.url})`,
      )
      .join("\n");

    const prompt = [
      "You are a concise engineering reading coach.",
      "Pick ONE unread bookmark the engineer should read next.",
      "Return ONLY JSON with keys: recommendation (title string), reason (1 sentence), focus (1 short action).",
      "Prefer foundational or high-leverage material over noise.",
      "Unread bookmarks:",
      catalog,
    ].join("\n");

    const { text } = await generateText(prompt);
    const json = extractJsonObject(text);

    const recommendation =
      typeof json?.recommendation === "string" && json.recommendation.trim()
        ? json.recommendation.trim()
        : localFallback.recommendation;
    const reason =
      typeof json?.reason === "string" && json.reason.trim()
        ? json.reason.trim()
        : localFallback.reason;
    const focus =
      typeof json?.focus === "string" && json.focus.trim()
        ? json.focus.trim()
        : localFallback.focus;

    return { recommendation, reason, focus };
  } catch {
    return localFallback;
  }
}

function formatBookmarkContext(bookmarks: Bookmark[]): string {
  if (bookmarks.length === 0) {
    return "The reading queue is currently empty.";
  }

  return bookmarks
    .slice(0, 40)
    .map((item, index) => {
      const status = item.read ? "read" : "unread";
      const summary = item.summary || item.description || "no summary yet";
      const site = item.siteName ? ` | site: ${item.siteName}` : "";
      return `${index + 1}. [${item.tag}] (${status}) ${item.title}${site}\n   URL: ${item.url}\n   Summary: ${summary}`;
    })
    .join("\n");
}

export async function chatAboutBookmarks(input: {
  question: string;
  history?: ChatMessage[];
  bookmarks: Bookmark[];
}): Promise<ChatResult> {
  const question = input.question.trim();
  if (!question) {
    return {
      ok: false,
      message: "Type a question first.",
      reply: null,
    };
  }

  if (!getApiKey()) {
    return {
      ok: false,
      message:
        "No Gemini API key found. Add a free GEMINI_API_KEY from https://aistudio.google.com/apikey to .env.local, then restart the dev server.",
      reply: null,
    };
  }

  const history = (input.history ?? [])
    .filter((item) => item.content.trim())
    .slice(-8)
    .map((item) => `${item.role.toUpperCase()}: ${item.content.trim()}`)
    .join("\n");

  const prompt = [
    "You are PulseBot, an assistant inside PulseBoard (an engineering reading queue).",
    "Answer using the live bookmark list below. Do not invent bookmarks that are not listed.",
    "Be concise (3-8 sentences). Prefer actionable reading advice.",
    "If the user asks for something outside the queue, say so and still help with general engineering guidance briefly.",
    "",
    "LIVE BOOKMARKS:",
    formatBookmarkContext(input.bookmarks),
    "",
    history ? `RECENT CHAT:\n${history}` : "RECENT CHAT: (none)",
    "",
    `USER: ${question}`,
    "ASSISTANT:",
  ].join("\n");

  try {
    const { text, model } = await generateText(prompt);
    return {
      ok: true,
      message: `Live reply from ${model}.`,
      reply: text,
    };
  } catch (error) {
    const detail =
      error instanceof Error ? error.message : "Unknown Gemini API error";

    if (isRetryableModelError(error)) {
      return {
        ok: false,
        message:
          "Gemini is busy right now (high demand). Wait ~20 seconds and try again — we already rotate free models automatically.",
        reply: null,
      };
    }

    return {
      ok: false,
      message: `Gemini request failed: ${detail}`,
      reply: null,
    };
  }
}
