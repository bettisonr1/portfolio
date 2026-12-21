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

## Deployment Model

- Frontend: built in CI and uploaded to the S3 bucket behind CloudFront (see "Site deploys" below, once enabled).
- Backend: containerized with Docker and intended for ECS Fargate (not deployed yet).
- MongoDB: expected to be provided as `MONGODB_URI` (for example MongoDB Atlas).
- Infrastructure: Terraform in `infra/terraform`, with state in S3 (`portfolio-terraform-state-<account-id>`, key `portfolio/prod/terraform.tfstate`, locked with an S3 lock file).

## GitHub Actions

| Workflow | Runs on | Does |
| --- | --- | --- |
| `ci-cd.yml` (CI) | PRs and pushes to `main` | Builds the frontend, smoke-checks the backend |
| `terraform.yml` | PRs and pushes to `main` that touch `infra/terraform/**` | PR: fmt, validate, plan, posts the plan as a comment. Push to `main`: plans again and, if there are changes, applies that exact plan after the `production` environment allows it |

Terraform never runs on pushes that don't touch `infra/terraform/**`.

## One-time AWS and GitHub setup for Terraform

1. GitHub OIDC identity provider in IAM (`token.actions.githubusercontent.com`, audience `sts.amazonaws.com`).
2. Two IAM roles trusting that provider:
   - Plan role: trust `repo:bettisonr1/portfolio:pull_request` and `repo:bettisonr1/portfolio:ref:refs/heads/main`; read-only access to the managed resources and to the state bucket.
   - Apply role: trust `repo:bettisonr1/portfolio:environment:production`; permission to manage the resources in this Terraform and read/write the state bucket.
3. GitHub environment `production`, limited to the `main` branch. Add a required reviewer if you want an approval click before each apply.
4. Repository variables (Settings, Secrets and variables, Actions, Variables): `AWS_REGION`, `TF_PLAN_ROLE_ARN`, `TF_APPLY_ROLE_ARN`.
5. Branch protection on `main`: require pull requests and the `plan` check.

## Next Steps

1. Replace placeholder portfolio copy in frontend.
2. Implement blog CRUD or static markdown pipeline.
3. Add CV upload/storage strategy.
4. Add contact form persistence and anti-spam.
5. Complete ECS service/image deployment wiring in Terraform + workflow.

## Site deploys

`.github/workflows/deploy-site.yml` publishes the frontend after a merge to `main` that changes `frontend/**` (or by hand with "Run workflow" in the Actions tab). It builds with `npm ci`, uploads `frontend/dist` to the site bucket (hashed files in `assets/` cached for a year, everything else `no-cache`), then invalidates CloudFront. To roll back, revert the commit on `main` or re-run the workflow from an earlier commit.

One-time setup:

1. IAM role `portfolio-site-deploy`, trusting the GitHub OIDC provider for `repo:bettisonr1/portfolio:ref:refs/heads/main`, with only: `s3:ListBucket` on the bucket, `s3:PutObject` and `s3:DeleteObject` on `bucket/*`, and `cloudfront:CreateInvalidation` on the distribution.
2. Repository variables: `AWS_REGION`, `DEPLOY_ROLE_ARN`, `SITE_BUCKET` (`portfolio-prod-frontend-site`), `CLOUDFRONT_DISTRIBUTION_ID`.
