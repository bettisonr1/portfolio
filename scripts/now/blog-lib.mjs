// Pure helpers for the Blog feed (blog.json, built from a Medium RSS feed).
// No network or file access here, so everything is covered by blog-lib.test.mjs.

export const BLOG_LIMITS = {
  // Characters of the post's text sent to the model for a teaser.
  maxPromptChars: 5000,
  // Characters allowed in a published teaser.
  maxTeaserChars: 200,
  // Tags kept per post.
  maxTags: 5,
};

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** Decodes the XML/HTML entities Medium uses (named ones above plus numeric). */
export function decodeEntities(s) {
  return (s ?? "").replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code) => {
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[code.toLowerCase()] ?? m;
  });
}

/** Inner text of a tag's content, unwrapping CDATA. */
function unwrap(raw) {
  const s = (raw ?? "").trim();
  const cdata = s.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/);
  return cdata ? cdata[1] : decodeEntities(s);
}

function tagValues(xml, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "g");
  return [...xml.matchAll(re)].map((m) => unwrap(m[1]));
}

const first = (xml, tag) => tagValues(xml, tag)[0] ?? null;

/** Drops Medium's tracking query string (?source=rss-...) from a post URL. */
export function cleanUrl(url) {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    u.search = "";
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}

/**
 * Parses a Medium RSS feed into posts, newest first:
 * { id, title, url, publishedAt, tags, text }. `text` is the post body as plain
 * text, used only to write the teaser; it is not published.
 */
export function parseMediumFeed(xml) {
  const items = [...(xml ?? "").matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  const posts = [];
  for (const item of items) {
    const url = cleanUrl(first(item, "link"));
    const id = (first(item, "guid") ?? url ?? "").trim();
    const title = decodeEntities(first(item, "title") ?? "").replace(/\s+/g, " ").trim();
    if (!id || !title || !url) continue;
    const date = Date.parse(first(item, "pubDate") ?? first(item, "atom:updated") ?? "");
    const html = first(item, "content:encoded") ?? first(item, "description") ?? "";
    posts.push({
      id,
      title,
      url,
      publishedAt: Number.isNaN(date) ? null : new Date(date).toISOString(),
      tags: [...new Set(tagValues(item, "category").map((t) => decodeEntities(t).trim().toLowerCase()).filter(Boolean))].slice(
        0,
        BLOG_LIMITS.maxTags,
      ),
      text: htmlToText(html),
    });
  }
  return sortPosts(posts);
}

/** Plain text from a post's HTML: no tags, scripts, figures or captions. */
export function htmlToText(html) {
  return decodeEntities(
    (html ?? "")
      .replace(/<(script|style|figure|figcaption)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<\/(p|h\d|li|blockquote|pre)>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t ]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
}

/** Newest first; undated posts last. */
export function sortPosts(posts) {
  return [...posts].sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
}

/** Opening text of the post sent to the model, capped in size. */
export function teaserPrompt(post, limits = BLOG_LIMITS) {
  let body = post.text ?? "";
  if (body.length > limits.maxPromptChars) body = body.slice(0, limits.maxPromptChars) + "…";
  return [`Title: ${post.title}`, post.tags?.length ? `Tags: ${post.tags.join(", ")}` : null, "", "Post:", body]
    .filter((l) => l !== null)
    .join("\n");
}

/** One clean line of plain text, cut at a word boundary if it's too long. */
export function cleanTeaser(text, max = BLOG_LIMITS.maxTeaserChars) {
  let s = (text ?? "")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^["'“]|["'”]$/g, "");
  if (s.length > max) {
    s = s.slice(0, max);
    const cut = s.lastIndexOf(" ");
    s = (cut > max * 0.6 ? s.slice(0, cut) : s).replace(/[,;:.\s]+$/, "") + "…";
  }
  return s;
}

/** Used without an API key or when the model call fails: the post's first sentence. */
export function fallbackTeaser(post) {
  // Skip Medium's leading title/subtitle headings: take the first line that reads like prose.
  const lines = (post.text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  const firstPara = lines.find((l) => /[.!?]$/.test(l) || l.length > 80) ?? lines[0] ?? "";
  const sentence = firstPara.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? firstPara;
  return cleanTeaser(sentence);
}

/**
 * Merges the latest feed into the published posts. The RSS feed only holds
 * about the 10 newest posts, so older published posts are kept as they are.
 * Posts in both keep their stored teaser (and fallback flag) but take the
 * feed's title, URL, date and tags, in case the post was edited.
 *
 * Returns { posts, fresh }, where `fresh` lists the feed posts not published
 * before, or published with a fallback teaser, which need a teaser written.
 */
export function mergePosts(previous, feedPosts) {
  const byId = new Map((previous ?? []).map((p) => [p.id, p]));
  const fresh = [];
  for (const post of feedPosts) {
    const old = byId.get(post.id);
    const { text, ...published } = post;
    const keep = old?.teaser && !old.teaserFallback;
    byId.set(post.id, {
      ...published,
      teaser: old?.teaser ?? null,
      ...(old?.teaserFallback ? { teaserFallback: true } : {}),
    });
    if (!keep) fresh.push(post);
  }
  return { posts: sortPosts([...byId.values()]), fresh };
}

/** True when the published file would be the same apart from generatedAt. */
export function sameBlog(prev, next) {
  if (!prev || !Array.isArray(prev.posts)) return false;
  const strip = (feed) => JSON.stringify({ profileUrl: feed.profileUrl ?? null, posts: feed.posts });
  return strip(prev) === strip(next);
}
