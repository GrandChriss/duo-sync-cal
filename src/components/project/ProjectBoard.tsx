import { format } from "date-fns";
import { lt } from "date-fns/locale";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { PROJECT_STAGES } from "@/types/project";
import type { Project } from "@/types/project";
import type { Profile } from "@/types/calendar";

interface ProjectBoardProps {
  projects: Project[];
  profiles: Profile[];
  onEdit: (project: Project) => void;
  onDelete: (projectId: string) => void;
}

export const ProjectBoard = ({ projects, profiles, onEdit, onDelete }: ProjectBoardProps) => {
  const getProfile = (userId: string) => {
    return profiles.find((p) => p.id === userId);
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "Aukštas":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      case "Vidutinis":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "Mažas":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getProgressPercentage = (completedStages: string[]) => {
    return (completedStages.length / PROJECT_STAGES.length) * 100;
  };

  return (
    <div className="space-y-4">
      {projects.map((project) => {
        const profile = getProfile(project.user_id);
        const progress = getProgressPercentage(project.completed_stages);

        return (
          <Card key={project.id} className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-2">{project.name}</h3>
                {project.description && (
                  <p className="text-sm text-muted-foreground mb-3">
                    {project.description}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant="outline" className={getUrgencyColor(project.urgency)}>
                    {project.urgency}
                  </Badge>
                  <Badge variant="outline">
                    Terminas: {format(new Date(project.deadline), "PPP", { locale: lt })}
                  </Badge>
                  {profile && (
                    <Badge variant="secondary">{profile.full_name}</Badge>
                  )}
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onEdit(project)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(project.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Įvykdymo Etapai</span>
                <span className="text-muted-foreground">
                  {project.completed_stages.length} / {PROJECT_STAGES.length}
                </span>
              </div>
              <Progress value={progress} className="h-2" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {PROJECT_STAGES.map((stage, index) => {
                  const isCompleted = project.completed_stages.includes(stage);
                  return (
                    <div
                      key={stage}
                      className={`text-sm p-2 rounded border ${
                        isCompleted
                          ? "bg-primary/10 border-primary/20 text-primary font-medium"
                          : "bg-muted/50 border-border text-muted-foreground"
                      }`}
                    >
                      <span className="mr-2">{index + 1}.</span>
                      {stage}
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
