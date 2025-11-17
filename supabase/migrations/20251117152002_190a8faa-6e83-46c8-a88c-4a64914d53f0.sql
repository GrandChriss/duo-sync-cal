-- Add time fields to events table
ALTER TABLE events
ADD COLUMN start_time TEXT,
ADD COLUMN end_time TEXT;