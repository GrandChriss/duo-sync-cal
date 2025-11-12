export type Assignee = "Me" | "Svajus";
export type Urgency = "low" | "medium" | "high";

export interface Event {
  id: string;
  date: string; // ISO date string
  title: string;
  description: string | null;
  assignee: Assignee;
  urgency: Urgency;
  created_at: string;
}
