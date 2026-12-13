import { useEffect, useState } from "react";
import Section from "./Section";

// "Currently working on": reads /data/now.json, which a daily GitHub Actions
// job (.github/workflows/now.yml) writes to the site bucket. Renders nothing
// until the file exists, so the site looks the same before the first run.

const FEED_URL = "/data/now.json";
const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function timeAgo(iso) {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return null;
  const minutes = Math.round((then - Date.now()) / 60000);
  if (Math.abs(minutes) < 60) return relative.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relative.format(hours, "hour");
  return relative.format(Math.round(hours / 24), "day");
}

export default function NowSection({ open, onToggle }) {
  const [items, setItems] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch(FEED_URL, { cache: "no-cache" })
      .then((res) => {
        // CloudFront answers unknown paths with index.html, so check the type too.
        const type = res.headers.get("content-type") ?? "";
        if (!res.ok || !type.includes("json")) throw new Error("no feed");
        return res.json();
      })
      .then((feed) => {
        if (!cancelled && Array.isArray(feed?.items)) setItems(feed.items);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (items === null) return null;

  const latest = items[0]?.lastActiveAt && timeAgo(items[0].lastActiveAt);
  const meta =
    items.length === 0
      ? "Nothing recent"
      : `${items.length} ${items.length === 1 ? "project" : "projects"}${latest ? ` · latest ${latest}` : ""}`;

  return (
    <Section id="now" title="Currently working on" meta={meta} open={open} onToggle={onToggle}>
      {items.length === 0 ? (
        <p className="text-2xl text-[#1f2937]">Nothing pushed in the last couple of weeks.</p>
      ) : (
        items.map((item) => (
          <article
            key={item.repo}
            className="mb-4 border-2 border-black bg-[#e3f4ff] p-4 last:mb-0"
          >
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-3xl uppercase tracking-wide">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-2 underline-offset-4 hover:text-[#1d4ed8]"
                >
                  {item.name ?? item.repo}
                </a>
              </h3>
              {item.lastActiveAt && (
                <time dateTime={item.lastActiveAt} className="text-xl text-[#374151]">
                  active {timeAgo(item.lastActiveAt)}
                </time>
              )}
            </div>
            <p className="text-2xl leading-7 text-[#1f2937]">{item.summary}</p>
            {item.language && (
              <p className="mt-2 inline-block border-2 border-black bg-[#ffcf56] px-2 text-lg uppercase">
                {item.language}
              </p>
            )}
          </article>
        ))
      )}
    </Section>
  );
}
