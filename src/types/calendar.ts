export type Urgency = "low" | "medium" | "high";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
}

export interface Event {
  id: string;
  date: string; // ISO date string
  title: string;
  description: string | null;
  assignee: string; // Profile full_name for display
  urgency: Urgency;
  user_id: string; // Profile ID
  created_at: string;
  start_time: string | null;
  end_time: string | null;
}
