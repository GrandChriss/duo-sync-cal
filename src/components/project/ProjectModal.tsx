import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { lt } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { PROJECT_STAGES } from "@/types/project";
import type { Project, ProjectUrgency } from "@/types/project";
import type { Profile } from "@/types/calendar";

interface ProjectModalProps {
  open: boolean;
  onClose: () => void;
  project: Project | null;
  profiles: Profile[];
}

export const ProjectModal = ({ open, onClose, project, profiles }: ProjectModalProps) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [completedStages, setCompletedStages] = useState<string[]>([]);
  const [deadline, setDeadline] = useState<Date | undefined>();
  const [urgency, setUrgency] = useState<ProjectUrgency>("Vidutinis");
  const [assignedUserId, setAssignedUserId] = useState<string>("");

  useEffect(() => {
    if (project) {
      setName(project.name);
      setDescription(project.description || "");
      setCompletedStages(project.completed_stages || []);
      setDeadline(project.deadline ? new Date(project.deadline) : undefined);
      setUrgency(project.urgency);
      setAssignedUserId(project.user_id);
    } else {
      setName("");
      setDescription("");
      setCompletedStages([]);
      setDeadline(undefined);
      setUrgency("Vidutinis");
      setAssignedUserId(user?.id || "");
    }
  }, [project, user]);

  const mutation = useMutation({
    mutationFn: async (data: {
      name: string;
      description: string;
      completed_stages: string[];
      deadline: string;
      urgency: ProjectUrgency;
      user_id: string;
    }) => {
      if (project) {
        const { error } = await supabase
          .from("projects")
          .update(data)
          .eq("id", project.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("projects").insert([data]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success(project ? "Projektas atnaujintas" : "Projektas sukurtas");
      onClose();
    },
    onError: (error) => {
      toast.error("Klaida: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !deadline || !assignedUserId) {
      toast.error("Užpildykite visus laukus");
      return;
    }

    mutation.mutate({
      name: name.trim(),
      description: description.trim(),
      completed_stages: completedStages,
      deadline: format(deadline, "yyyy-MM-dd"),
      urgency,
      user_id: assignedUserId,
    });
  };

  const toggleStage = (stage: string) => {
    setCompletedStages((prev) =>
      prev.includes(stage) ? prev.filter((s) => s !== stage) : [...prev, stage]
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {project ? "Redaguoti Projektą" : "Naujas Projektas"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Pavadinimas *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Įveskite projekto pavadinimą"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Aprašymas</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Įveskite projekto aprašymą"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assignee">Priskirtas *</Label>
            <Select value={assignedUserId} onValueChange={setAssignedUserId}>
              <SelectTrigger>
                <SelectValue placeholder="Pasirinkite vartotoją" />
              </SelectTrigger>
              <SelectContent>
                {profiles.map((profile) => (
                  <SelectItem key={profile.id} value={profile.id}>
                    {profile.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label>Įvykdymo Etapai</Label>
            <div className="space-y-2">
              {PROJECT_STAGES.map((stage, index) => (
                <div key={stage} className="flex items-center space-x-2">
                  <Checkbox
                    id={`stage-${index}`}
                    checked={completedStages.includes(stage)}
                    onCheckedChange={() => toggleStage(stage)}
                  />
                  <label
                    htmlFor={`stage-${index}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {index + 1}. {stage}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Terminas *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !deadline && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {deadline ? format(deadline, "PPP", { locale: lt }) : "Pasirinkite datą"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={deadline}
                    onSelect={setDeadline}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="urgency">Skubumas *</Label>
              <Select value={urgency} onValueChange={(v) => setUrgency(v as ProjectUrgency)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mažas">Mažas</SelectItem>
                  <SelectItem value="Vidutinis">Vidutinis</SelectItem>
                  <SelectItem value="Aukštas">Aukštas</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Atšaukti
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saugoma..." : project ? "Atnaujinti" : "Sukurti"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
