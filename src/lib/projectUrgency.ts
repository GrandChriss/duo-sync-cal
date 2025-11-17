import type { ProjectUrgency } from "@/types/project";
import { PROJECT_STAGES } from "@/types/project";

export function calculateUrgency(
  completedStages: string[],
  deadline: string
): ProjectUrgency {
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const daysUntilDeadline = Math.ceil(
    (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  const completionPercentage =
    (completedStages.length / PROJECT_STAGES.length) * 100;

  // High urgency conditions
  if (daysUntilDeadline <= 7 && completionPercentage < 80) {
    return "Aukštas";
  }
  if (daysUntilDeadline <= 14 && completionPercentage < 50) {
    return "Aukštas";
  }
  if (daysUntilDeadline <= 3) {
    return "Aukštas";
  }

  // Medium urgency conditions
  if (daysUntilDeadline <= 21 && completionPercentage < 70) {
    return "Vidutinis";
  }
  if (daysUntilDeadline <= 30 && completionPercentage < 40) {
    return "Vidutinis";
  }

  // Low urgency - deadline is far or project is mostly complete
  return "Mažas";
}
