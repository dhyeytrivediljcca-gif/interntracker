-- Add company contact person phone & email columns
ALTER TABLE "Company"
  ADD COLUMN IF NOT EXISTS "contactPersonPhone" TEXT,
  ADD COLUMN IF NOT EXISTS "contactPersonEmail" TEXT;
