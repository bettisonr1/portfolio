import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  cleanTeaser,
  cleanUrl,
  decodeEntities,
  fallbackTeaser,
  htmlToText,
  mergePosts,
  parseMediumFeed,
  sameBlog,
  teaserPrompt,
} from "./blog-lib.mjs";

const xml = readFileSync(new URL("./fixtures/medium-feed.xml", import.meta.url), "utf8");

test("parseMediumFeed reads posts newest first, with clean URLs and tags", () => {
  const posts = parseMediumFeed(xml);
  assert.equal(posts.length, 2);
  const [a, b] = posts;
  assert.equal(a.id, "https://medium.com/p/1a2b3c");
  assert.equal(a.title, "Shipping a static site with S3 & CloudFront");
  assert.equal(a.url, "https://medium.com/@example/shipping-a-static-site-1a2b3c");
  assert.equal(a.publishedAt, "2026-12-02T09:15:00.000Z");
  assert.deepEqual(a.tags, ["aws", "terraform"]);
  assert.match(a.text, /^Shipping a static site\nHosting a portfolio doesn’t need a server\./);
  assert.doesNotMatch(a.text, /caption/);
  assert.equal(b.id, "https://medium.com/p/9z9z");
  assert.deepEqual(b.tags, []);
});

test("parseMediumFeed skips items without a title or link and tolerates junk", () => {
  assert.deepEqual(parseMediumFeed("<item><title>x</title></item>"), []);
  assert.deepEqual(parseMediumFeed(""), []);
  assert.deepEqual(parseMediumFeed(null), []);
});

test("decodeEntities handles named and numeric entities", () => {
  assert.equal(decodeEntities("a &amp; b &#8217; &#x2014; &bogus;"), "a & b ’ — &bogus;");
});

test("cleanUrl drops the tracking query and rejects junk", () => {
  assert.equal(cleanUrl(" https://medium.com/@x/p-1?source=rss#a "), "https://medium.com/@x/p-1");
  assert.equal(cleanUrl("not a url"), null);
  assert.equal(cleanUrl(null), null);
});

test("htmlToText keeps paragraphs on their own lines", () => {
  assert.equal(htmlToText("<p>One <b>two</b></p><p>Three</p><script>x()</script>"), "One two\nThree");
});

test("fallbackTeaser uses the first real sentence", () => {
  const [a, b] = parseMediumFeed(xml);
  assert.equal(fallbackTeaser(a), "Hosting a portfolio doesn’t need a server.");
  assert.equal(fallbackTeaser(b), "Short.");
});

test("cleanTeaser strips markdown and quotes and caps length", () => {
  assert.equal(cleanTeaser('"**A** line"'), "A line");
  const long = cleanTeaser("word ".repeat(100), 50);
  assert.ok(long.length <= 51 && long.endsWith("…"));
});

test("teaserPrompt caps the post text", () => {
  const p = teaserPrompt({ title: "T", tags: ["a"], text: "x".repeat(20) }, { maxPromptChars: 10 });
  assert.equal(p, "Title: T\nTags: a\n\nPost:\nxxxxxxxxxx…");
});

test("mergePosts keeps old posts and teasers and only marks new ones fresh", () => {
  const [a, b] = parseMediumFeed(xml);
  const ancient = { id: "old", title: "Ancient", url: "https://medium.com/p/old", publishedAt: "2020-01-01T00:00:00.000Z", tags: [], teaser: "Kept." };
  const previous = [
    ancient,
    { id: a.id, title: "Old title", url: a.url, publishedAt: a.publishedAt, tags: [], teaser: "Written before." },
    { id: b.id, title: b.title, url: b.url, publishedAt: b.publishedAt, tags: [], teaser: "Short.", teaserFallback: true },
  ];
  const c = { ...a, id: "new", title: "New", publishedAt: "2026-12-10T00:00:00.000Z" };
  const { posts, fresh } = mergePosts(previous, [c, a, b]);
  assert.deepEqual(posts.map((p) => p.id), ["new", a.id, b.id, "old"]);
  assert.deepEqual(fresh.map((p) => p.id), ["new", b.id]);
  const merged = posts.find((p) => p.id === a.id);
  assert.equal(merged.title, a.title);
  assert.equal(merged.teaser, "Written before.");
  assert.equal("text" in merged, false);
  assert.deepEqual(posts.at(-1), ancient);
});

test("mergePosts with no previous file marks every feed post fresh", () => {
  const feed = parseMediumFeed(xml);
  const { posts, fresh } = mergePosts(null, feed);
  assert.equal(posts.length, 2);
  assert.equal(fresh.length, 2);
  assert.equal(posts[0].teaser, null);
});

test("sameBlog ignores generatedAt", () => {
  const posts = [{ id: "a", teaser: "x" }];
  assert.equal(sameBlog({ generatedAt: "1", profileUrl: "u", posts }, { generatedAt: "2", profileUrl: "u", posts }), true);
  assert.equal(sameBlog({ profileUrl: "u", posts }, { profileUrl: "u", posts: [] }), false);
  assert.equal(sameBlog(null, { posts }), false);
});
