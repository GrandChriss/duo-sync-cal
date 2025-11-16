-- Remove the restrictive check constraint on assignee field
ALTER TABLE events DROP CONSTRAINT IF EXISTS events_assignee_check;