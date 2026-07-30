output "uploads_bucket" {
  value = aws_s3_bucket.uploads.bucket
}

output "redis_subnet_group" {
  value = aws_elasticache_subnet_group.redis.name
}

output "postgres_subnet_group" {
  value = aws_db_subnet_group.postgres.name
}
