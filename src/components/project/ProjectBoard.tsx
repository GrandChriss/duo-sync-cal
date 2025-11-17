import { useState } from "react";
import { format } from "date-fns";
import { lt } from "date-fns/locale";
import { Pencil, Trash2, MapPin, ChevronDown, ChevronUp, Calendar, Banknote, User, Phone, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { PROJECT_STAGES } from "@/types/project";
import type { Project } from "@/types/project";
import { useIsMobile } from "@/hooks/use-mobile";
import { FileUpload, FileList } from "@/components/project/FileUpload";
import { useQueryClient } from "@tanstack/react-query";
interface ProjectBoardProps {
  projects: Project[];
  onEdit: (project: Project) => void;
  onDelete: (projectId: string) => void;
}
export const ProjectBoard = ({
  projects,
  onEdit,
  onDelete
}: ProjectBoardProps) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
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
    return completedStages.length / PROJECT_STAGES.length * 100;
  };
  const calculateProfit = (projectPrice: number | null, expensesPrice: number | null) => {
    if (projectPrice === null) return null;
    return projectPrice - (expensesPrice || 0);
  };
  const toggleExpand = (projectId: string) => {
    setExpandedId(expandedId === projectId ? null : projectId);
  };
  return <div className="space-y-3">
      {projects.map(project => {
      const progress = getProgressPercentage(project.completed_stages);
      const profit = calculateProfit(project.project_price, project.expenses_price);
      const isExpanded = expandedId === project.id;
      return <Card key={project.id} className="overflow-hidden">
            {/* Compact List View */}
            <div className="p-4 cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => toggleExpand(project.id)}>
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-semibold truncate">{project.name}</h3>
                    {!project.archived && (
                      <Badge variant="outline" className={getUrgencyColor(project.urgency)}>
                        {project.urgency}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                    {project.customer_address && <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        <span className="truncate">{project.customer_address}</span>
                      </div>}
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>{format(new Date(project.deadline), "PPP", { locale: lt })}</span>
                    </div>
                    {project.project_price !== null && <div className="flex items-center gap-1">
                        <Banknote className="h-3 w-3" />
                        <span>{Math.round(project.project_price)}€</span>
                      </div>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isExpanded ? <ChevronUp className="h-5 w-5 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 text-muted-foreground" />}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="relative">
                <Progress value={progress} className="h-6" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-medium text-foreground">
                    {project.completed_stages.length} / {PROJECT_STAGES.length}
                  </span>
                </div>
              </div>
            </div>

            {/* Expanded Details */}
            {isExpanded && <div className="border-t border-border p-4 bg-muted/20">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center justify-end mb-3">
                      <span className="text-xs text-muted-foreground">
                        Sukurta: {format(new Date(project.created_at), "PPP", {
                    locale: lt
                  })}
                      </span>
                    </div>

                    {/* Customer Info */}
                    {(project.customer_name || project.customer_address || project.customer_phone || project.customer_additional_info) && <div className="mb-4 p-3 bg-background rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div className="space-y-2">
                            {project.customer_name && <div className="flex items-start gap-2">
                                <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                                <span>{project.customer_name}</span>
                              </div>}
                            {project.customer_phone && <a 
                                href={`tel:${project.customer_phone}`}
                                className="flex items-start gap-2 hover:text-primary transition-colors cursor-pointer"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                                <span className="hover:underline">{project.customer_phone}</span>
                              </a>}
                            {project.customer_address && <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(project.customer_address)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-start gap-2 hover:text-primary transition-colors cursor-pointer"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                                <span className="hover:underline">{project.customer_address}</span>
                              </a>}
                          </div>
                          {project.customer_additional_info && <div className="flex items-start gap-2">
                              <Info className="h-4 w-4 text-muted-foreground mt-0.5" />
                              <span>{project.customer_additional_info}</span>
                            </div>}
                        </div>
                      </div>}

                    {/* Financial Info */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {project.project_price !== null && <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">
                          Kaina: {Math.round(project.project_price)}€
                        </Badge>}
                      {project.expenses_price !== null && project.expenses_price > 0 && <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/20">
                          Išlaidos: {Math.round(project.expenses_price)}€
                        </Badge>}
                      {profit !== null && <Badge variant="outline" className={profit >= 0 ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"}>
                          Pelnas: {Math.round(profit)}€
                        </Badge>}
                    </div>

                    {/* Stages */}
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold mb-2">Etapai</h4>
                      <div className="grid grid-cols-1 gap-3">
                        {PROJECT_STAGES.map((stage, index) => {
                    const isCompleted = project.completed_stages.includes(stage);
                    return <div key={stage} className={`p-3 rounded-lg border ${isCompleted ? "bg-primary/10 border-primary/20" : "bg-muted/50 border-border"}`}>
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <span className={`text-[17px] ${isCompleted ? "text-primary font-medium" : "text-muted-foreground"}`}>
                                    {index + 1}. {stage}
                                  </span>
                                </div>
                                <FileUpload 
                                  projectId={project.id} 
                                  stage={stage}
                                  onUploadComplete={() => queryClient.invalidateQueries({ queryKey: ["project-files"] })}
                                  maxFiles={3}
                                />
                              </div>
                              <FileList 
                                projectId={project.id} 
                                stage={stage}
                                onFileDeleted={() => queryClient.invalidateQueries({ queryKey: ["project-files"] })}
                              />
                            </div>;
                  })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 justify-end">
                  <Button variant="ghost" size="icon" onClick={e => {
              e.stopPropagation();
              onEdit(project);
            }}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={e => {
              e.stopPropagation();
              onDelete(project.id);
            }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>}
          </Card>;
    })}
    </div>;
};