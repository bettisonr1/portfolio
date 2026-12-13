output "frontend_bucket_name" {
  description = "S3 bucket for frontend deploys"
  value       = aws_s3_bucket.frontend.bucket
}

output "frontend_cloudfront_domain" {
  description = "CloudFront domain for the frontend"
  value       = aws_cloudfront_distribution.frontend.domain_name
}

output "frontend_cloudfront_distribution_id" {
  description = "CloudFront distribution ID (for cache invalidations)"
  value       = aws_cloudfront_distribution.frontend.id
}

output "backend_ecr_repository_url" {
  description = "ECR repo URL for backend image"
  value       = aws_ecr_repository.backend.repository_url
}

output "backend_ecs_cluster_name" {
  description = "ECS cluster name for backend service"
  value       = aws_ecs_cluster.backend.name
}
