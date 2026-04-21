output "frontend_bucket_name" {
  description = "S3 bucket for frontend deploys"
  value       = aws_s3_bucket.frontend.bucket
}

output "frontend_website_url" {
  description = "Public website endpoint"
  value       = aws_s3_bucket_website_configuration.frontend.website_endpoint
}

output "backend_ecr_repository_url" {
  description = "ECR repo URL for backend image"
  value       = aws_ecr_repository.backend.repository_url
}

output "backend_ecs_cluster_name" {
  description = "ECS cluster name for backend service"
  value       = aws_ecs_cluster.backend.name
}
