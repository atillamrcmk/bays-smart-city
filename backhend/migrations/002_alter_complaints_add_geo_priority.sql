-- Adds priority and geo fields for richer dashboard/map capabilities.
ALTER TABLE complaints
ADD COLUMN IF NOT EXISTS priority_score SMALLINT NOT NULL DEFAULT 5 CHECK (priority_score BETWEEN 1 AND 10),
ADD COLUMN IF NOT EXISTS latitude NUMERIC(9, 6),
ADD COLUMN IF NOT EXISTS longitude NUMERIC(9, 6);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'complaints_status_check'
  ) THEN
    ALTER TABLE complaints
    ADD CONSTRAINT complaints_status_check CHECK (status IN ('open', 'in_progress', 'closed'));
  END IF;
END $$;
