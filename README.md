# Portfolio Website Skeleton

Starter scaffold for a portfolio site with:

- React frontend
- Node.js/Express backend
- MongoDB database
- Terraform deployment on AWS
- GitHub Actions CI/CD on pushes to `main`

## Project Structure

```
.
├── frontend/              # React app (Vite)
├── backend/               # Node.js API (Express + Mongoose)
├── infra/terraform/       # Terraform IaC for AWS resources
└── .github/workflows/     # GitHub Actions pipeline
```

## Local Development

### 1) Frontend

```bash
cd frontend
npm install
npm run dev
```

### 2) Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Set `MONGODB_URI` in `backend/.env`.

### 3) Terraform

```bash
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars
terraform init
terraform plan
```

## Deployment Model (Skeleton)

- Frontend: built in CI and uploaded to S3 static website bucket.
- Backend: containerized with Docker and intended for ECS Fargate.
- MongoDB: expected to be provided as `MONGODB_URI` (for example MongoDB Atlas).
- Terraform outputs provide deploy targets to CI.

## GitHub Actions

Workflow file: `.github/workflows/ci-cd.yml`

On push to `main`:
- installs dependencies
- runs basic frontend/backend checks
- builds frontend
- runs Terraform plan/apply
- syncs frontend build to S3

## Required GitHub Secrets

- `AWS_ROLE_TO_ASSUME` (recommended with OIDC)
- `AWS_REGION`
- `TF_STATE_BUCKET` (if you later move to remote backend)
- `TF_STATE_KEY` (if you later move to remote backend)

You can also switch to access key secrets if needed (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`).

## Next Steps

1. Replace placeholder portfolio copy in frontend.
2. Implement blog CRUD or static markdown pipeline.
3. Add CV upload/storage strategy.
4. Add contact form persistence and anti-spam.
5. Complete ECS service/image deployment wiring in Terraform + workflow.

## "Currently working on" feed

`.github/workflows/now.yml` runs daily at 06:23 UTC (and on demand from the Actions tab). `scripts/now/generate.mjs` reads the owner's public GitHub events from the last 14 days, collects their own non-merge commits on the branches they pushed to, and asks Claude for a one or two sentence summary of each active repo. It publishes up to 4 repos to `s3://<site bucket>/data/now.json`, and the site's `NowSection` component renders them. The section stays hidden until that file exists.

- Public, non-fork, non-archived repos only. Bot commits and other people's commits are ignored.
- A repo's summary is regenerated only when its set of commits changed since the published file, so quiet days cost no model calls, and the upload is skipped when nothing changed.
- At most 40 commit subjects (plus 300 characters of each body, 6,000 characters in total) are sent to the model per repo.
- Without `ANTHROPIC_API_KEY` (or if the call fails), the newest commit subject is used instead.

Setup: repository secret `ANTHROPIC_API_KEY`. It reuses the site deploy variables `AWS_REGION`, `DEPLOY_ROLE_ARN`, `SITE_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`. Optional variables: `NOW_REPOS` (allow-list, comma separated), `NOW_EXCLUDE`, `NOW_MODEL` (default `claude-opus-5-5`), `NOW_LOOKBACK_DAYS`, `NOW_MAX_REPOS`, `NOW_GITHUB_USER`, `SITE_URL` (default `https://robbettison.com`).

Run the tests with `cd scripts/now && npm ci && npm test`.
