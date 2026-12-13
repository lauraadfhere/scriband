-- Migration: in-case messaging + document tracking ids
-- Apply with: psql $DATABASE_URL -f this_file.sql
-- Column names use quoted camelCase to match Prisma's default field mapping.

-- Per-document tracking id (e.g. DOC-9F3A2C1B) shown in the UI for traceability
ALTER TABLE consultation_files
  ADD COLUMN IF NOT EXISTS "trackingId" TEXT;

-- Backfill tracking ids for existing documents
UPDATE consultation_files
SET "trackingId" = 'DOC-' || upper(substr(replace(id::text, '-', ''), 1, 8))
WHERE "trackingId" IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS consultation_files_tracking_id_key
  ON consultation_files("trackingId");

-- In-case messages between patient and assigned doctor
CREATE TABLE IF NOT EXISTS consultation_messages (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "consultationRequestId" UUID NOT NULL REFERENCES consultation_requests(id) ON DELETE CASCADE,
  "senderId"              UUID NOT NULL REFERENCES users(id),
  body                    TEXT NOT NULL,
  "attachmentFileId"      UUID REFERENCES consultation_files(id) ON DELETE SET NULL,
  "readAt"                TIMESTAMPTZ,
  "createdAt"             TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS consultation_messages_request_idx ON consultation_messages("consultationRequestId");
CREATE INDEX IF NOT EXISTS consultation_messages_sender_idx  ON consultation_messages("senderId");
