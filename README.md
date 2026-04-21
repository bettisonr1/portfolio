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
