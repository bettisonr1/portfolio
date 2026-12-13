terraform {
  required_version = ">= 1.10.0"

  backend "s3" {
    bucket       = "portfolio-terraform-state-103942587771"
    key          = "portfolio/prod/terraform.tfstate"
    region       = "eu-west-2"
    encrypt      = true
    use_lockfile = true
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}
