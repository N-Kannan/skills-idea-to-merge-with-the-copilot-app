export type Bookmark = {
  url: string;
  slug: string;
};

export const BOOKMARK_SEPARATOR = ' :: ';

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

export function normalizeUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function loadBookmarks(serialized: string | null): Bookmark[] {
  if (!serialized) return [];

  try {
    const parsed: unknown = JSON.parse(serialized);
    if (!Array.isArray(parsed)) return [];

    const bookmarks: Bookmark[] = [];
    const seenSlugs = new Set<string>();
    for (const item of parsed) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;

      const candidate = item as Record<string, unknown>;
      if (typeof candidate.url !== 'string' || typeof candidate.slug !== 'string') continue;

      const url = normalizeUrl(candidate.url);
      if (!url || !/^mona-[0-9A-Za-z]+$/.test(candidate.slug) || seenSlugs.has(candidate.slug)) continue;

      bookmarks.push({ url, slug: candidate.slug });
      seenSlugs.add(candidate.slug);
    }

    return bookmarks;
  } catch {
    return [];
  }
}

export function nextSlug(bookmarks: Bookmark[]): string {
  let value = bookmarks.length;
  let slug: string;

  do {
    value += 1;
    let remaining = value;
    let encoded = '';
    while (remaining > 0) {
      encoded = BASE62[remaining % BASE62.length] + encoded;
      remaining = Math.floor(remaining / BASE62.length);
    }
    slug = `mona-${encoded || '0'}`;
  } while (bookmarks.some((bookmark) => bookmark.slug === slug));

  return slug;
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url}${BOOKMARK_SEPARATOR}${bookmark.slug}`;
}
