import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cleanSummary,
  commitDigest,
  fallbackSummary,
  fingerprint,
  parseList,
  pushTargetsFromEvents,
  repoAllowed,
  repoEligible,
  isBotCommit,
  sameFeed,
  selectCommits,
} from "./lib.mjs";

const user = "rob";
const since = "2026-12-01T00:00:00Z";
const push = (repo, ref, at, extra = {}) => ({
  type: "PushEvent",
  actor: { login: "rob" },
  repo: { name: repo },
  payload: { ref, head: "abc", before: "def" },
  created_at: at,
  public: true,
  ...extra,
});

test("parseList trims, lower-cases and drops blanks", () => {
  assert.deepEqual(parseList(" Foo, rob/Bar ,,\nbaz "), ["foo", "rob/bar", "baz"]);
  assert.deepEqual(parseList(undefined), []);
});

test("pushTargetsFromEvents keeps recent own branch pushes only", () => {
  const events = [
    push("rob/a", "refs/heads/main", "2026-12-10T10:00:00Z"),
    push("rob/a", "refs/heads/feature", "2026-12-11T10:00:00Z"),
    push("rob/old", "refs/heads/main", "2026-11-01T10:00:00Z"),
    push("rob/tag", "refs/tags/v1", "2026-12-10T10:00:00Z"),
    push("rob/b", "refs/heads/main", "2026-12-10T10:00:00Z", { actor: { login: "dependabot[bot]" } }),
    push("rob/c", "refs/heads/main", "2026-12-10T10:00:00Z", { public: false }),
    { type: "WatchEvent", actor: { login: "rob" }, repo: { name: "x/y" }, created_at: "2026-12-10T10:00:00Z" },
  ];
  const t = pushTargetsFromEvents(events, { user, since });
  assert.deepEqual([...t.keys()], ["rob/a"]);
  assert.deepEqual([...t.get("rob/a").branches].sort(), ["feature", "main"]);
  assert.equal(t.get("rob/a").lastPushAt, "2026-12-11T10:00:00Z");
});

test("allow-list and deny-list", () => {
  assert.equal(repoAllowed("rob/a", {}), true);
  assert.equal(repoAllowed("rob/a", { allow: ["b"] }), false);
  assert.equal(repoAllowed("rob/a", { allow: ["a"] }), true);
  assert.equal(repoAllowed("Rob/A", { allow: ["rob/a"] }), true);
  assert.equal(repoAllowed("rob/a", { allow: ["a"], deny: ["rob/a"] }), false);
});

test("repoEligible rejects private, forks and archived repos", () => {
  assert.equal(repoEligible({ private: false, fork: false, archived: false }), true);
  assert.equal(repoEligible({ private: true, fork: false }), false);
  assert.equal(repoEligible({ private: false, fork: true }), false);
  assert.equal(repoEligible({ private: false, fork: false, archived: true }), false);
  assert.equal(repoEligible(null), false);
});

const commit = (sha, date, message, extra = {}) => ({
  sha,
  parents: [{}],
  author: { login: "rob", type: "User" },
  commit: { message, author: { date } },
  ...extra,
});

test("selectCommits dedupes across branches, drops merges and bots, keeps any human author", () => {
  const main = [commit("1", "2026-12-02T00:00:00Z", "first"), commit("2", "2026-12-05T00:00:00Z", "second")];
  const feature = [
    commit("2", "2026-12-05T00:00:00Z", "second"),
    commit("3", "2026-12-06T00:00:00Z", "Merge branch", { parents: [{}, {}] }),
    commit("4", "2026-12-07T00:00:00Z", "bump", { author: { login: "renovate[bot]", type: "Bot" } }),
    commit("5", "2026-12-08T00:00:00Z", "via Claude Code", { author: { login: "claude", type: "User" } }),
    commit("6", "2026-12-09T00:00:00Z", "unlinked author", { author: null }),
    commit("7", "2026-12-09T00:00:00Z", "ci bump", {
      author: null,
      commit: { message: "ci bump", author: { date: "2026-12-09T00:00:00Z", name: "github-actions[bot]", email: "41898282+github-actions[bot]@users.noreply.github.com" } },
    }),
  ];
  const out = selectCommits([main, feature, null]);
  assert.deepEqual(out.map((c) => c.sha), ["6", "5", "2", "1"]);
});

test("fingerprint ignores order and changes with content", () => {
  const a = [{ sha: "1" }, { sha: "2" }];
  assert.equal(fingerprint(a), fingerprint([...a].reverse()));
  assert.notEqual(fingerprint(a), fingerprint([{ sha: "1" }]));
});

test("commitDigest caps per-commit body and total size", () => {
  const long = "x".repeat(1000);
  const commits = Array.from({ length: 100 }, (_, i) => ({
    sha: String(i),
    date: "2026-12-10T00:00:00Z",
    message: `Subject ${i}\n\n${long}`,
  }));
  const digest = commitDigest(commits);
  assert.ok(digest.length <= 6000, `digest is ${digest.length} chars`);
  assert.ok(digest.startsWith("- 2026-12-10 Subject 0 ("));
  assert.ok(!digest.includes("x".repeat(301)));
});

test("cleanSummary strips markdown and cuts long text at a word", () => {
  assert.equal(cleanSummary('  "**Adding** a `cache`"\n'), "Adding a cache");
  const cut = cleanSummary("word ".repeat(100), 50);
  assert.ok(cut.length <= 51);
  assert.ok(cut.endsWith("…"));
});

test("fallbackSummary uses the newest subject", () => {
  assert.equal(fallbackSummary([{ message: "Fix login\n\nbody" }]), "Fix login");
  assert.equal(fallbackSummary([]), "Recent commits");
});

test("sameFeed ignores generatedAt only", () => {
  const item = { repo: "rob/a", summary: "s", lastActiveAt: "t", commitCount: 1, fingerprint: "f" };
  const a = { generatedAt: "1", items: [item] };
  assert.equal(sameFeed(a, { generatedAt: "2", items: [{ ...item }] }), true);
  assert.equal(sameFeed(a, { generatedAt: "2", items: [{ ...item, summary: "t" }] }), false);
  assert.equal(sameFeed(null, a), false);
});

test("isBotCommit spots bots by account or by git author", () => {
  assert.equal(isBotCommit({ author: { login: "dependabot[bot]", type: "Bot" } }), true);
  assert.equal(isBotCommit({ author: null, commit: { author: { name: "renovate[bot]" } } }), true);
  assert.equal(isBotCommit({ author: { login: "claude", type: "User" }, commit: { author: { name: "Claude" } } }), false);
  assert.equal(isBotCommit({ author: null, commit: { author: { name: "Rob" } } }), false);
});
