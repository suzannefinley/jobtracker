#!/bin/sh
set -e

echo "Waiting for PostgreSQL to be ready..."
sleep 5

echo "Running database migrations..."
npm run db:push

echo "Seeding database..."
npm run db:seed || echo "Seeding skipped (may already be seeded)"

echo "Starting application..."
exec "$@"
