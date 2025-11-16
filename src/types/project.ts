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
  customer_name: string | null;
  customer_address: string | null;
  customer_phone: string | null;
  customer_additional_info: string | null;
  completed_stages: string[];
  deadline: string;
  urgency: ProjectUrgency;
  project_price: number | null;
  expenses_price: number | null;
  created_at: string;
  archived: boolean;
}
