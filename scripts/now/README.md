# "Currently working on" feed

`.github/workflows/now.yml` runs daily at 06:23 UTC (and on demand from the Actions tab). `scripts/now/generate.mjs` reads the owner's public GitHub events from the last 14 days, collects the non-merge commits on the branches they pushed to (any author, so commits made with Claude Code count as theirs), and asks Claude for a one or two sentence summary of each active repo. It publishes up to 4 repos to `s3://<site bucket>/data/now.json`, and the site's `NowSection` component renders them. The section stays hidden until that file exists.

- Public, non-fork, non-archived repos only. Merge commits and bot commits (Dependabot, Renovate, GitHub Actions and other `[bot]` authors) are ignored; every other commit counts, whoever the git author is.
- A repo's summary is regenerated only when its set of commits changed since the published file, so quiet days cost no model calls, and the upload is skipped when nothing changed.
- At most 40 commit subjects (plus 300 characters of each body, 6,000 characters in total) are sent to the model per repo.
- Without `ANTHROPIC_API_KEY` (or if the call fails), the newest commit subject is used instead.

Setup: repository secret `ANTHROPIC_API_KEY`. It reuses the site deploy variables `AWS_REGION`, `DEPLOY_ROLE_ARN`, `SITE_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`. Optional variables: `NOW_REPOS` (allow-list, comma separated), `NOW_EXCLUDE`, `NOW_MODEL` (default `claude-opus-5-5`), `NOW_LOOKBACK_DAYS`, `NOW_MAX_REPOS`, `NOW_GITHUB_USER`, `SITE_URL` (default `https://robbettison.com`).

Run the tests with `npm ci && npm test` in this folder.

## Blog feed (Medium)

The same daily job then runs `blog.mjs`, which builds `s3://<site bucket>/data/blog.json` for the site's Blog section (`frontend/src/BlogSection.jsx`).

- Reads `https://medium.com/feed/@<MEDIUM_USER>`. Medium only lists the ~10 newest posts, so the feed is merged into the published `blog.json` and older posts are kept. If the published file can't be read (anything other than "not there yet"), the run fails instead of publishing a shorter list.
- Claude writes a one-line teaser for each post that doesn't have one yet; stored teasers are reused, so a day without a new post makes no model calls. Without `ANTHROPIC_API_KEY` (or if the call fails) the post's first sentence is used, marked `teaserFallback`, and retried on the next run.
- Runs after `now.json` is published, so a Medium outage doesn't hold up the "Currently working on" section. The upload is skipped when nothing changed.
- The site deploy (`deploy-site.yml`) excludes `data/*` from its `--delete` sync, so `blog.json` survives deploys.

Optional variable: `MEDIUM_USER` (default `rob.bettison94`). To try it locally against the test feed: `MEDIUM_USER=example BLOG_FEED_FILE=fixtures/medium-feed.xml node blog.mjs`.
