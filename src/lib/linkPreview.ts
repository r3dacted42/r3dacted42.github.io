export type LinkMetadata = {
  title?: string;
  description?: string;
  image?: string;
};

const TIMEOUT_MS = 3000;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function decodeEntities(text: string) {
  return text.replace(/&(\w+);/g, (match, name) => ENTITIES[name.toLowerCase()] ?? match);
}

function getAttribute(tag: string, name: string) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>]+))`, "i"));
  return match?.[1] ?? match?.[2] ?? match?.[3];
}

function resolveUrl(value: string | undefined, base: string) {
  if (!value) return undefined;
  try {
    return new URL(value, base).href;
  } catch {
    return undefined;
  }
}

export async function getLinkMetadata(url: string): Promise<LinkMetadata> {
  const res = await fetch(url, {
    headers: { "user-agent": "Mozilla/5.0 (compatible; link-preview-bot)" },
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new Error(`Request failed with status ${res.status} ${res.statusText}`);
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (!/text\/html|application\/xhtml\+xml/i.test(contentType)) {
    return {};
  }

  const html = await res.text();
  const baseUrl = res.url || url;
  const meta = new Map<string, string>();

  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const key = (getAttribute(tag, "property") ?? getAttribute(tag, "name"))?.toLowerCase();
    const content = getAttribute(tag, "content")?.trim();
    if (key && content && !meta.has(key)) {
      meta.set(key, decodeEntities(content));
    }
  }

  const titleTag = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  const title =
    meta.get("og:title") ||
    (titleTag ? decodeEntities(titleTag.replace(/\s+/g, " ").trim()) : undefined);

  return {
    title: title || undefined,
    description: meta.get("description") || meta.get("og:description") || undefined,
    image: resolveUrl(meta.get("og:image"), baseUrl),
  };
}
