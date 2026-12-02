export type PageMetadata = {
  title: string;
  description: string;
  siteName: string;
  favicon: string;
  source: "live" | "fallback";
};

function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function readMetaContent(html: string, keys: string[]): string {
  for (const key of keys) {
    const patterns = [
      new RegExp(
        `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["'][^>]*>`,
        "i",
      ),
      new RegExp(
        `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["'][^>]*>`,
        "i",
      ),
    ];

    for (const pattern of patterns) {
      const match = html.match(pattern);
      if (match?.[1]) {
        return decodeHtml(match[1]);
      }
    }
  }
  return "";
}

function readTitle(html: string): string {
  const og = readMetaContent(html, ["og:title", "twitter:title"]);
  if (og) return og;

  const match = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  return match?.[1] ? decodeHtml(match[1]) : "";
}

function absoluteUrl(base: string, maybeRelative: string): string {
  try {
    return new URL(maybeRelative, base).toString();
  } catch {
    return maybeRelative;
  }
}

function readFavicon(html: string, pageUrl: string): string {
  const iconMatch =
    html.match(
      /<link[^>]+rel=["'](?:shortcut icon|icon|apple-touch-icon)["'][^>]+href=["']([^"']+)["'][^>]*>/i,
    ) ||
    html.match(
      /<link[^>]+href=["']([^"']+)["'][^>]+rel=["'](?:shortcut icon|icon|apple-touch-icon)["'][^>]*>/i,
    );

  if (iconMatch?.[1]) {
    return absoluteUrl(pageUrl, iconMatch[1]);
  }

  try {
    return new URL("/favicon.ico", pageUrl).toString();
  } catch {
    return "";
  }
}

function fallbackFromUrl(rawUrl: string): PageMetadata {
  const url = normalizeUrl(rawUrl);
  let hostname = url;
  try {
    hostname = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    // keep raw
  }

  return {
    title: hostname,
    description: "",
    siteName: hostname,
    favicon: "",
    source: "fallback",
  };
}

/** Fetches the live page and extracts title/description/favicon. Free — no paid API. */
export async function fetchPageMetadata(rawUrl: string): Promise<PageMetadata> {
  const url = normalizeUrl(rawUrl);
  const fallback = fallbackFromUrl(url);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "PulseBoardBot/1.0 (+personal portfolio reading queue; metadata fetch)",
        Accept: "text/html,application/xhtml+xml",
      },
      cache: "no-store",
    });
    clearTimeout(timeout);

    if (!response.ok) {
      return fallback;
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html") && !contentType.includes("xml")) {
      return fallback;
    }

    const html = (await response.text()).slice(0, 250_000);
    const title = readTitle(html) || fallback.title;
    const description = readMetaContent(html, [
      "og:description",
      "twitter:description",
      "description",
    ]).slice(0, 400);
    const siteName =
      readMetaContent(html, ["og:site_name"]) || fallback.siteName;
    const favicon = readFavicon(html, url);

    return {
      title: title.slice(0, 180),
      description,
      siteName,
      favicon,
      source: "live",
    };
  } catch {
    return fallback;
  }
}

export { normalizeUrl };
