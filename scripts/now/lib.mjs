// Pure helpers for the "Currently working on" feed. No network or file access
// here, so everything in this file is covered by lib.test.mjs.

import { createHash } from "node:crypto";

export const LIMITS = {
  // Characters of commit text sent to the model per repo.
  maxPromptChars: 6000,
  // Commits listed per repo in the prompt (newest first).
  maxCommitsPerRepo: 40,
  // Characters kept from a commit body after its subject line.
  maxBodyChars: 300,
  // Characters allowed in a published summary.
  maxSummaryChars: 280,
};

/** Splits a comma or newline separated list into trimmed, lower-cased entries. */
export function parseList(value) {
  if (!value) return [];
  return value
    .split(/[,\n]/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function isBotLogin(login) {
  return !login || /\[bot\]$/i.test(login) || /-bot$/i.test(login);
}

/**
 * Picks the repos and branches the user pushed to within the window, from the
 * public events feed. Since August 2025 PushEvent payloads no longer list
 * commits, so this only yields "where to look"; commits are fetched per branch.
 *
 * Returns Map<fullName, { branches: Set<string>, lastPushAt: string }>.
 */
export function pushTargetsFromEvents(events, { user, since, allow = [], deny = [] }) {
  const targets = new Map();
  const sinceMs = Date.parse(since);
  for (const ev of events) {
    if (ev.type !== "PushEvent") continue;
    if (Date.parse(ev.created_at) < sinceMs) continue;
    const actor = ev.actor?.login ?? "";
    if (actor.toLowerCase() !== user.toLowerCase() || isBotLogin(actor)) continue;
    if (ev.public === false) continue;
    const full = ev.repo?.name;
    if (!full) continue;
    if (!repoAllowed(full, { allow, deny })) continue;
    const ref = ev.payload?.ref ?? "";
    const branch = ref.startsWith("refs/heads/") ? ref.slice("refs/heads/".length) : null;
    if (!branch) continue;
    const entry = targets.get(full) ?? { branches: new Set(), lastPushAt: ev.created_at };
    entry.branches.add(branch);
    if (ev.created_at > entry.lastPushAt) entry.lastPushAt = ev.created_at;
    targets.set(full, entry);
  }
  return targets;
}

/** Allow-list wins when set; names match either "owner/repo" or just "repo". */
export function repoAllowed(fullName, { allow = [], deny = [] }) {
  const full = fullName.toLowerCase();
  const short = full.split("/")[1];
  const hit = (list) => list.includes(full) || list.includes(short);
  if (hit(deny)) return false;
  if (allow.length > 0) return hit(allow);
  return true;
}

/** Repo metadata check: public, not a fork, not archived. */
export function repoEligible(meta) {
  return Boolean(meta) && meta.private === false && meta.fork === false && meta.archived !== true;
}

/**
 * True for commits made by automation (Dependabot, Renovate, GitHub Actions…).
 * Checks the linked GitHub account first, then the raw git author name/email,
 * since bot commits aren't always linked to an account.
 */
export function isBotCommit(c) {
  if (c?.author?.type === "Bot") return true;
  if (c?.author?.login && isBotLogin(c.author.login)) return true;
  const name = c?.commit?.author?.name ?? "";
  const email = c?.commit?.author?.email ?? "";
  return /\[bot\]/i.test(name) || /\[bot\]@/i.test(email);
}

/**
 * Keeps every non-merge, non-bot commit, de-duplicated by SHA across branches,
 * newest first. Commits aren't filtered by author: anything in a repo the user
 * pushed to counts as their work, including commits authored by Claude Code.
 */
export function selectCommits(commitLists) {
  const seen = new Map();
  for (const list of commitLists) {
    for (const c of list ?? []) {
      if (!c?.sha || seen.has(c.sha)) continue;
      if ((c.parents?.length ?? 0) > 1) continue; // merge commit
      if (isBotCommit(c)) continue;
      const date = c.commit?.author?.date ?? c.commit?.committer?.date;
      seen.set(c.sha, { sha: c.sha, date, message: c.commit?.message ?? "" });
    }
  }
  return [...seen.values()].sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** Stable id for a repo's set of commits; unchanged id means reuse the old summary. */
export function fingerprint(commits) {
  const shas = commits.map((c) => c.sha).sort();
  return createHash("sha256").update(shas.join("\n")).digest("hex").slice(0, 16);
}

/** Commit subjects plus a short slice of each body, capped in total size. */
export function commitDigest(commits, limits = LIMITS) {
  const lines = [];
  let used = 0;
  for (const c of commits.slice(0, limits.maxCommitsPerRepo)) {
    const [subject, ...rest] = c.message.replace(/\r/g, "").split("\n");
    let body = rest.join(" ").replace(/\s+/g, " ").trim();
    if (body.length > limits.maxBodyChars) body = body.slice(0, limits.maxBodyChars) + "…";
    const day = (c.date ?? "").slice(0, 10);
    const line = `- ${day} ${subject.trim()}${body ? ` (${body})` : ""}`;
    if (used + line.length + 1 > limits.maxPromptChars) break;
    lines.push(line);
    used += line.length + 1;
  }
  return lines.join("\n");
}

/** One clean line of plain text, cut at a word boundary if it's too long. */
export function cleanSummary(text, max = LIMITS.maxSummaryChars) {
  let s = (text ?? "")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^["']|["']$/g, "");
  if (s.length > max) {
    s = s.slice(0, max);
    const cut = s.lastIndexOf(" ");
    s = (cut > max * 0.6 ? s.slice(0, cut) : s).replace(/[,;:.\s]+$/, "") + "…";
  }
  return s;
}

/** Used when there's no API key or the model call fails: newest commit subject. */
export function fallbackSummary(commits) {
  const subject = (commits[0]?.message ?? "").split("\n")[0];
  return cleanSummary(subject || "Recent commits");
}

/** True when the published file would be the same apart from generatedAt. */
export function sameFeed(prev, next) {
  if (!prev || !Array.isArray(prev.items)) return false;
  const strip = (feed) =>
    JSON.stringify(feed.items.map(({ repo, summary, lastActiveAt, commitCount, fingerprint: fp }) => ({
      repo,
      summary,
      lastActiveAt,
      commitCount,
      fp,
    })));
  return strip(prev) === strip(next);
}
