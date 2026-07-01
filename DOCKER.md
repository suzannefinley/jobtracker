# Docker Setup for Jobtrack App

This setup includes a complete Docker environment with PostgreSQL database, automatic migrations, and database seeding.

## Files Created

- **Dockerfile** - Multi-stage build for optimized Next.js production image
- **docker-compose.yml** - Orchestrates the app and PostgreSQL database
- **docker-entrypoint.sh** - Handles database migrations and seeding on startup
- **.dockerignore** - Optimizes Docker build by excluding unnecessary files
- **.env.example** - Template for environment variables

## Prerequisites

- Docker Desktop installed
- Docker Compose installed (included with Docker Desktop)

## Quick Start

1. **Set up environment variables**

   ```bash
   # Copy the example env file
   cp .env.example .env

   # Edit .env and add your Clerk authentication keys
   # NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   # CLERK_SECRET_KEY=sk_test_...
   ```

2. **Build and start the containers**

   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - App: http://localhost:3000
   - Database: localhost:5432

## Commands

### Start services

```bash
docker-compose up
```

### Start in detached mode (background)

```bash
docker-compose up -d
```

### Stop services

```bash
docker-compose down
```

### Stop and remove volumes (clears database)

```bash
docker-compose down -v
```

### Rebuild after code changes

```bash
docker-compose up --build
```

### View logs

```bash
docker-compose logs -f app
docker-compose logs -f postgres
```

### Access app container shell

```bash
docker exec -it jobtrack-app sh
```

### Access PostgreSQL

```bash
docker exec -it jobtrack-postgres psql -U jobtrack -d jobtrack_db
```

## What Happens on Startup

1. PostgreSQL container starts and initializes the database
2. App container waits for PostgreSQL to be healthy
3. Database schema is pushed using `npm run db:push`
4. Database is seeded with mock data using `npm run db:seed`
5. Next.js app starts on port 3000

## Environment Variables

The following environment variables are configured in docker-compose.yml:

- `DATABASE_URL` - PostgreSQL connection string (auto-configured)
- `NODE_ENV` - Set to "production"
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Your Clerk public key
- `CLERK_SECRET_KEY` - Your Clerk secret key

## Database Credentials

Default credentials (can be changed in docker-compose.yml):

- Host: localhost (or `postgres` from within containers)
- Port: 5432
- Database: jobtrack_db
- Username: jobtrack
- Password: jobtrack_password

## Persistent Data

Database data is stored in a Docker volume named `postgres_data`. This persists between container restarts. To start fresh:

```bash
docker-compose down -v
docker-compose up --build
```

## Production Deployment

For production, consider:

1. Using secrets management for sensitive environment variables
2. Setting stronger database passwords
3. Using a managed PostgreSQL service
4. Adding proper SSL/TLS certificates
5. Configuring proper logging and monitoring

## Troubleshooting

**Port already in use:**

```bash
# Stop other services using ports 3000 or 5432, or change ports in docker-compose.yml
```

**Database connection errors:**

```bash
# Check if PostgreSQL is healthy
docker-compose ps
docker-compose logs postgres
```

**App won't start:**

```bash
# Check app logs
docker-compose logs app

# Rebuild from scratch
docker-compose down -v
docker-compose up --build
```
