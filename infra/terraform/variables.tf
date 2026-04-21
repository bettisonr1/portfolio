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
