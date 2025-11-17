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
import { calculateUrgency } from "@/lib/projectUrgency";
import { FileUpload, FileList } from "@/components/project/FileUpload";

interface ProjectModalProps {
  open: boolean;
  onClose: () => void;
  project: Project | null;
}

export const ProjectModal = ({ open, onClose, project }: ProjectModalProps) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAdditionalInfo, setCustomerAdditionalInfo] = useState("");
  const [completedStages, setCompletedStages] = useState<string[]>([]);
  const [deadline, setDeadline] = useState<Date | undefined>();
  const [urgency, setUrgency] = useState<ProjectUrgency>("Vidutinis");
  const [projectPrice, setProjectPrice] = useState("");
  const [expensesPrice, setExpensesPrice] = useState("");

  useEffect(() => {
    if (project) {
      setName(project.name);
      setCustomerName(project.customer_name || "");
      setCustomerAddress(project.customer_address || "");
      setCustomerPhone(project.customer_phone || "");
      setCustomerAdditionalInfo(project.customer_additional_info || "");
      setCompletedStages(project.completed_stages || []);
      setDeadline(project.deadline ? new Date(project.deadline) : undefined);
      setUrgency(project.urgency);
      setProjectPrice(project.project_price?.toString() || "");
      setExpensesPrice(project.expenses_price?.toString() || "");
    } else {
      setName("");
      setCustomerName("");
      setCustomerAddress("");
      setCustomerPhone("");
      setCustomerAdditionalInfo("");
      setCompletedStages([]);
      setDeadline(undefined);
      setUrgency("Vidutinis");
      setProjectPrice("");
      setExpensesPrice("");
    }
  }, [project]);

  const mutation = useMutation({
    mutationFn: async (data: {
      name: string;
      customer_name: string;
      customer_address: string;
      customer_phone: string;
      customer_additional_info: string;
      completed_stages: string[];
      deadline: string;
      urgency: ProjectUrgency;
      project_price: number | null;
      expenses_price: number | null;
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

  const archiveMutation = useMutation({
    mutationFn: async (projectId: string) => {
      const { error } = await supabase
        .from("projects")
        .update({ archived: true })
        .eq("id", projectId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Projektas užbaigtas ir perkeltas į archyvą");
      onClose();
    },
    onError: (error) => {
      toast.error("Klaida: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !deadline) {
      toast.error("Užpildykite visus privalomus laukus");
      return;
    }

    const deadlineStr = format(deadline, "yyyy-MM-dd");
    const calculatedUrgency = calculateUrgency(completedStages, deadlineStr);

    mutation.mutate({
      name: name.trim(),
      customer_name: customerName.trim(),
      customer_address: customerAddress.trim(),
      customer_phone: customerPhone.trim(),
      customer_additional_info: customerAdditionalInfo.trim(),
      completed_stages: completedStages,
      deadline: deadlineStr,
      urgency: calculatedUrgency,
      project_price: projectPrice ? parseFloat(projectPrice) : null,
      expenses_price: expensesPrice ? parseFloat(expensesPrice) : null,
    });
  };

  const toggleStage = (stage: string) => {
    setCompletedStages((prev) =>
      prev.includes(stage) ? prev.filter((s) => s !== stage) : [...prev, stage]
    );
  };

  const handleArchive = () => {
    if (!project) return;
    
    if (completedStages.length !== PROJECT_STAGES.length) {
      toast.error("Užbaikite visus etapus prieš archyvuodami projektą");
      return;
    }

    if (confirm("Ar tikrai norite užbaigti šį projektą ir perkelti į archyvą?")) {
      archiveMutation.mutate(project.id);
    }
  };

  const allStagesCompleted = completedStages.length === PROJECT_STAGES.length;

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

          <div className="space-y-3">
            <Label className="text-base font-semibold">Užsakovas</Label>
            <div className="space-y-3 pl-2">
              <div className="space-y-2">
                <Label htmlFor="customerName">Vardas</Label>
                <Input
                  id="customerName"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Įveskite užsakovo vardą"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerAddress">Adresas</Label>
                <Input
                  id="customerAddress"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Įveskite adresą"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerPhone">Telefono numeris</Label>
                <Input
                  id="customerPhone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Įveskite telefono numerį"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerAdditionalInfo">Papildoma info</Label>
                <Textarea
                  id="customerAdditionalInfo"
                  value={customerAdditionalInfo}
                  onChange={(e) => setCustomerAdditionalInfo(e.target.value)}
                  placeholder="Įveskite papildomą informaciją"
                  rows={2}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Įvykdymo Etapai</Label>
            <div className="space-y-3">
              {PROJECT_STAGES.map((stage, index) => (
                <div key={stage} className="border rounded-lg p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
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
                    {project && (
                      <FileUpload 
                        projectId={project.id} 
                        stage={stage}
                        onUploadComplete={() => queryClient.invalidateQueries({ queryKey: ["project-files"] })}
                        maxFiles={3}
                      />
                    )}
                  </div>
                  {project && (
                    <FileList 
                      projectId={project.id} 
                      stage={stage}
                      onFileDeleted={() => queryClient.invalidateQueries({ queryKey: ["project-files"] })}
                    />
                  )}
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
              <Label>Skubumas (automatiškai)</Label>
              <div className="flex items-center h-10 px-3 py-2 bg-muted rounded-md border border-input">
                <span className="text-sm font-medium">
                  {deadline && completedStages
                    ? calculateUrgency(completedStages, format(deadline, "yyyy-MM-dd"))
                    : urgency}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="projectPrice">Projekto kaina (€)</Label>
              <Input
                id="projectPrice"
                type="number"
                step="0.01"
                value={projectPrice}
                onChange={(e) => setProjectPrice(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expensesPrice">Išlaidos (€)</Label>
              <Input
                id="expensesPrice"
                type="number"
                step="0.01"
                value={expensesPrice}
                onChange={(e) => setExpensesPrice(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="flex justify-between gap-2 pt-4">
            <div>
              {project && !project.archived && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleArchive}
                  disabled={!allStagesCompleted || archiveMutation.isPending}
                  className="bg-green-500/10 text-green-600 border-green-500/20 hover:bg-green-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {archiveMutation.isPending ? "Užbaigiama..." : "Užbaigti"}
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Atšaukti
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Saugoma..." : project ? "Atnaujinti" : "Sukurti"}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
