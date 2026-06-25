# Running with Docker Compose (Recommended for Development)

This guide explains how to run the application using Docker Compose, which avoids localhost proxy interception issues.

## Why Docker?

When running Next.js on the Windows host with MinIO in Docker, the Windows network stack uses a system proxy (Ztunnel) that intercepts connections to `localhost:9000`, causing socket hang-ups.

Running Next.js inside Docker eliminates this issue because:
- Both services communicate through Docker's internal network
- No Windows proxy interception
- Consistent development/production environments

## Setup

### 1. Build and Start All Services

```bash
docker-compose up --build
```

This will:
- Build the Next.js application Docker image
- Start MinIO on `http://localhost:9000` (accessible from Windows)
- Start Next.js on `http://localhost:3000`

### 2. Access the Application

- **Next.js App**: http://localhost:3000
- **MinIO Console**: http://localhost:9001
  - Username: `minioadmin`
  - Password: `minioadmin`

### 3. Verify MinIO is Running

```bash
# Check if MinIO container is running
docker ps | grep minio

# Check MinIO logs
docker logs minio
```

## Docker Internal Networking

When running in Docker, the environment variables are automatically configured to use:
- `STORAGE_ENDPOINT=http://minio:9000` (internal Docker network)
- Video uploads connect through Docker's network bridge, not Windows networking

## Local Development (Without Docker)

If you need to run Next.js on Windows without Docker:

1. MinIO must be accessible without proxy interception
2. Current Ztunnel proxy makes this difficult
3. Consider:
   - Disabling local proxy during development
   - Using a different storage provider
   - Running in WSL2 with Docker Desktop integration

## Stopping Services

```bash
docker-compose down
```

## Cleaning Data

```bash
# Stop and remove containers
docker-compose down

# Remove MinIO data volume
docker volume rm agilisium-lms_minio_data

# Restart
docker-compose up
```

## Troubleshooting

### Connection refused to minio:9000
- Ensure `docker-compose up --build` completed successfully
- Check `docker logs minio`
- Verify MinIO container is healthy: `docker ps`

### Port 3000 already in use
```bash
docker-compose down  # Stop other containers
# Or change the port in docker-compose.yml
```

### Storage not working in app
- Check app logs: `docker logs agilisium-app`
- Verify environment variables in docker-compose.yml
- Ensure MinIO is running: `docker logs minio`
