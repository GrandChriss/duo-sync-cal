-- Create events table for shared to-do calendar
CREATE TABLE public.events (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date date NOT NULL,
  title text NOT NULL,
  description text,
  assignee text NOT NULL CHECK (assignee IN ('Me', 'Svajus')),
  urgency text NOT NULL CHECK (urgency IN ('low', 'medium', 'high')),
  created_at timestamp with time zone DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_events_date ON public.events(date);
CREATE INDEX idx_events_assignee ON public.events(assignee);

-- Enable Row Level Security
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations for now (MVP without auth)
-- TODO: Replace with user-specific policies when auth is enforced
CREATE POLICY "Allow all operations on events for now"
  ON public.events
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Insert sample data for testing
INSERT INTO public.events (date, title, description, assignee, urgency) VALUES
  (CURRENT_DATE, 'Review Q1 metrics', 'Analyze performance data and prepare summary', 'Me', 'high'),
  (CURRENT_DATE + 1, 'Client presentation', 'Prepare slides for new feature demo', 'Svajus', 'high'),
  (CURRENT_DATE + 2, 'Code review', 'Review PRs from last week', 'Me', 'medium'),
  (CURRENT_DATE + 5, 'Team sync', 'Weekly planning and retrospective', 'Svajus', 'low'),
  (CURRENT_DATE + 7, 'Deploy updates', 'Push latest changes to production', 'Me', 'medium'),
  (CURRENT_DATE + 10, 'Research new tools', 'Evaluate alternatives for project management', 'Svajus', 'low'),
  (CURRENT_DATE + 14, 'Security audit', 'Review authentication and RLS policies', 'Me', 'high'),
  (CURRENT_DATE + 20, 'Blog post draft', 'Write about recent technical challenges', 'Svajus', 'low');