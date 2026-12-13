-- Migration: preferred language and preferred times on consultation requests
-- Apply with: psql $DATABASE_URL -f this_file.sql
-- Column names are quoted camelCase to match Prisma's default field mapping.

ALTER TABLE consultation_requests
  ADD COLUMN IF NOT EXISTS "preferredLanguage" TEXT,
  ADD COLUMN IF NOT EXISTS "preferredTimes"    TEXT;
