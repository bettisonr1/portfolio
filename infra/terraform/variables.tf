variable "project_name" {
  description = "Prefix used for naming resources"
  type        = string
  default     = "portfolio"
}

variable "aws_region" {
  description = "AWS deployment region"
  type        = string
  default     = "eu-west-2"
}

variable "environment" {
  description = "Environment name"
  type        = string
  default     = "prod"
}

variable "frontend_aliases" {
  description = "Custom domain names served by CloudFront"
  type        = list(string)
  default     = ["robbettison.com", "www.robbettison.com"]
}

variable "frontend_certificate_arn" {
  description = "ACM certificate ARN (us-east-1) for the CloudFront aliases"
  type        = string
  default     = "arn:aws:acm:us-east-1:103942587771:certificate/e691b72f-c6a7-42bb-bd56-7c5e102d9e66"
}
