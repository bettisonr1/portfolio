# "Currently working on" feed

`.github/workflows/now.yml` runs daily at 06:23 UTC (and on demand from the Actions tab). `scripts/now/generate.mjs` reads the owner's public GitHub events from the last 14 days, collects the non-merge commits on the branches they pushed to (any author, so commits made with Claude Code count as theirs), and asks Claude for a one or two sentence summary of each active repo. It publishes up to 4 repos to `s3://<site bucket>/data/now.json`, and the site's `NowSection` component renders them. The section stays hidden until that file exists.

- Public, non-fork, non-archived repos only. Merge commits and bot commits (Dependabot, Renovate, GitHub Actions and other `[bot]` authors) are ignored; every other commit counts, whoever the git author is.
- A repo's summary is regenerated only when its set of commits changed since the published file, so quiet days cost no model calls, and the upload is skipped when nothing changed.
- At most 40 commit subjects (plus 300 characters of each body, 6,000 characters in total) are sent to the model per repo.
- Without `ANTHROPIC_API_KEY` (or if the call fails), the newest commit subject is used instead.

Setup: repository secret `ANTHROPIC_API_KEY`. It reuses the site deploy variables `AWS_REGION`, `DEPLOY_ROLE_ARN`, `SITE_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`. Optional variables: `NOW_REPOS` (allow-list, comma separated), `NOW_EXCLUDE`, `NOW_MODEL` (default `claude-opus-5-5`), `NOW_LOOKBACK_DAYS`, `NOW_MAX_REPOS`, `NOW_GITHUB_USER`, `SITE_URL` (default `https://robbettison.com`).

Run the tests with `npm ci && npm test` in this folder.
