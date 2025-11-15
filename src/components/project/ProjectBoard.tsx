import { format } from "date-fns";
import { lt } from "date-fns/locale";
import { Pencil, Trash2, User, MapPin, Phone, Info, TrendingUp, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { PROJECT_STAGES } from "@/types/project";
import type { Project } from "@/types/project";

interface ProjectBoardProps {
  projects: Project[];
  onEdit: (project: Project) => void;
  onDelete: (projectId: string) => void;
}

export const ProjectBoard = ({ projects, onEdit, onDelete }: ProjectBoardProps) => {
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

  const calculateProfit = (projectPrice: number | null, expensesPrice: number | null) => {
    if (projectPrice === null) return null;
    return projectPrice - (expensesPrice || 0);
  };

  return (
    <div className="space-y-4">
      {projects.map((project) => {
        const progress = getProgressPercentage(project.completed_stages);
        const profit = calculateProfit(project.project_price, project.expenses_price);

        return (
          <Card key={project.id} className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold">{project.name}</h3>
                  <span className="text-xs text-muted-foreground">
                    Sukurta: {format(new Date(project.created_at), "PPP", { locale: lt })}
                  </span>
                </div>

                {(project.customer_name || project.customer_address || project.customer_phone || project.customer_additional_info) && (
                  <div className="mb-4 p-3 bg-muted/30 rounded-lg">
                    <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Užsakovas
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      {project.customer_name && (
                        <div className="flex items-start gap-2">
                          <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                          <span>{project.customer_name}</span>
                        </div>
                      )}
                      {project.customer_address && (
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                          <span>{project.customer_address}</span>
                        </div>
                      )}
                      {project.customer_phone && (
                        <div className="flex items-start gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                          <span>{project.customer_phone}</span>
                        </div>
                      )}
                      {project.customer_additional_info && (
                        <div className="flex items-start gap-2 col-span-full">
                          <Info className="h-4 w-4 text-muted-foreground mt-0.5" />
                          <span>{project.customer_additional_info}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant="outline" className={getUrgencyColor(project.urgency)}>
                    {project.urgency}
                  </Badge>
                  <Badge variant="outline">
                    Terminas: {format(new Date(project.deadline), "PPP", { locale: lt })}
                  </Badge>
                  {project.project_price !== null && (
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">
                      <DollarSign className="h-3 w-3 mr-1" />
                      Kaina: €{project.project_price.toFixed(2)}
                    </Badge>
                  )}
                  {project.expenses_price !== null && project.expenses_price > 0 && (
                    <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/20">
                      Išlaidos: €{project.expenses_price.toFixed(2)}
                    </Badge>
                  )}
                  {profit !== null && (
                    <Badge variant="outline" className={profit >= 0 ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"}>
                      <TrendingUp className="h-3 w-3 mr-1" />
                      Pelnas: €{profit.toFixed(2)}
                    </Badge>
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
