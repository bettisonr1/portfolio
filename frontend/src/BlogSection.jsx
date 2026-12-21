import { useEffect, useState } from "react";
import Section from "./Section";
import { groupPosts } from "./blogTopics";
import profile from "./profile";

// Blog: reads /data/blog.json, which the daily feed job (.github/workflows/now.yml)
// builds from the Medium RSS feed. Each post links out to Medium. Until the file
// exists (or if it can't be loaded) the section just points to the Medium profile.

const FEED_URL = "/data/blog.json";
const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

function formatDate(iso) {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? null : dateFormat.format(t);
}

const linkClass = "underline decoration-2 underline-offset-4 hover:bg-[#ffcf56]";

export default function BlogSection({ open, onToggle }) {
  const [feed, setFeed] = useState(null);
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch(FEED_URL, { cache: "no-cache" })
      .then((res) => {
        // CloudFront answers unknown paths with index.html, so check the type too.
        const type = res.headers.get("content-type") ?? "";
        if (!res.ok || !type.includes("json")) throw new Error("no feed");
        return res.json();
      })
      .then((json) => {
        if (!cancelled && Array.isArray(json?.posts)) setFeed(json);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const posts = feed?.posts ?? [];
  // Only topics that have posts, Tech first.
  const groups = groupPosts(posts, profile.blogTopics);
  const current = groups.find((g) => g.topic === picked) ?? groups[0];
  const profileUrl = feed?.profileUrl || profile.medium;
  const meta = posts.length
    ? `${posts.length} ${posts.length === 1 ? "post" : "posts"} on Medium`
    : profileUrl
      ? "On Medium"
      : null;

  return (
    <Section id="blog" title="Blog" meta={meta} open={open} onToggle={onToggle}>
      {posts.length === 0 && (
        <p className="text-2xl text-[#1f2937]">
          {profileUrl ? (
            <>
              My writing lives on{" "}
              <a href={profileUrl} target="_blank" rel="noreferrer" className={linkClass}>
                Medium
              </a>
              .
            </>
          ) : (
            "Posts are on the way."
          )}
        </p>
      )}

      {groups.length > 1 && (
        <div role="group" aria-label="Filter posts by topic" className="mb-4 flex flex-wrap gap-3">
          {groups.map(({ topic, label, posts: inGroup }) => (
            <button
              key={topic}
              type="button"
              aria-pressed={topic === current.topic}
              onClick={() => setPicked(topic)}
              className={`cursor-pointer border-2 border-black px-3 py-1.5 text-xl hover:bg-[#ffcf56] ${
                topic === current.topic ? "bg-[#ffcf56] shadow-[3px_3px_0_#000]" : "bg-[#fffaf0]"
              }`}
            >
              {label} ({inGroup.length})
            </button>
          ))}
        </div>
      )}

      {current?.posts.map((post) => {
        const date = formatDate(post.publishedAt);
        return (
          <article key={post.id} className="mb-4 border-2 border-black bg-[#d9ffd2] p-4 last:mb-0">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-3xl uppercase tracking-wide [overflow-wrap:anywhere]">
                <a href={post.url} target="_blank" rel="noreferrer" className="decoration-2 underline-offset-4 hover:underline">
                  {post.title}
                </a>
              </h3>
              {date && (
                <time dateTime={post.publishedAt} className="text-xl text-[#374151]">
                  {date}
                </time>
              )}
            </div>
            {post.teaser && <p className="text-2xl leading-7 text-[#1f2937]">{post.teaser}</p>}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {post.tags?.slice(0, 3).map((tag) => (
                <span key={tag} className="border-2 border-black bg-[#ffcf56] px-2 text-lg uppercase">
                  {tag}
                </span>
              ))}
              <a
                href={post.url}
                target="_blank"
                rel="noreferrer"
                className="ml-auto border-2 border-black bg-[#87d8ff] px-3 py-1 text-xl text-black transition hover:-translate-y-0.5 hover:bg-[#63c6f6]"
              >
                Read on Medium <span aria-hidden="true">→</span>
                <span className="sr-only"> ({post.title})</span>
              </a>
            </div>
          </article>
        );
      })}

      {posts.length > 0 && profileUrl && (
        <p className="mt-4 text-xl">
          <a href={profileUrl} target="_blank" rel="noreferrer" className={linkClass}>
            All posts on Medium
          </a>
        </p>
      )}
    </Section>
  );
}
