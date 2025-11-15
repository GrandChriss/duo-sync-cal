export const PROJECT_STAGES = [
  "Matavimai",
  "Brėžinys",
  "Pjovimas ir Kantavimas",
  "Surinkimas",
  "Montavimas",
] as const;

export type ProjectStage = typeof PROJECT_STAGES[number];

export type ProjectUrgency = "Mažas" | "Vidutinis" | "Aukštas";

export interface Project {
  id: string;
  name: string;
  description: string | null;
  completed_stages: string[];
  deadline: string;
  urgency: ProjectUrgency;
  user_id: string;
  created_at: string;
}
