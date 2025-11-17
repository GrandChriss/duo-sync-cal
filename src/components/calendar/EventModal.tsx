import { useEffect, useState } from "react";
import { format } from "date-fns";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import type { Event, Urgency, Profile } from "@/types/calendar";

interface EventModalProps {
  profiles: Profile[];
  isOpen: boolean;
  onClose: () => void;
  event: Event | null;
  prefilledDate: Date | null;
}

const urgencyOptions: { value: Urgency; label: string }[] = [
  { value: "low", label: "Žemas" },
  { value: "medium", label: "Vidutinis" },
  { value: "high", label: "Aukštas" },
];

export const EventModal = ({ profiles, isOpen, onClose, event, prefilledDate }: EventModalProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [assigneeId, setAssigneeId] = useState<string>("");
  const [urgency, setUrgency] = useState<Urgency>("medium");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { profile } = useAuth();

  const queryClient = useQueryClient();

  useEffect(() => {
    if (isOpen) {
      if (event) {
        setTitle(event.title);
        setDescription(event.description || "");
        setDate(event.date);
        setAssigneeId(event.user_id);
        setUrgency(event.urgency);
        setStartTime(event.start_time || "");
        setEndTime(event.end_time || "");
      } else {
        setTitle("");
        setDescription("");
        setDate(prefilledDate ? format(prefilledDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"));
        setAssigneeId(profile?.id || profiles[0]?.id || "");
        setUrgency("medium");
        setStartTime("");
        setEndTime("");
      }
      setErrors({});
    }
  }, [isOpen, event, prefilledDate, profile, profiles]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = "Pavadinimas privalomas";
    if (title.length > 120) newErrors.title = "Pavadinimas turi būti trumpesnis nei 120 simbolių";
    if (!date) newErrors.date = "Data privaloma";
    if (description.length > 2000) newErrors.description = "Aprašymas turi būti trumpesnis nei 2000 simbolių";
    if (startTime && !/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(startTime)) {
      newErrors.startTime = "Neteisingas laiko formatas (HH:MM)";
    }
    if (endTime && !/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(endTime)) {
      newErrors.endTime = "Neteisingas laiko formatas (HH:MM)";
    }
    if (startTime && endTime && startTime >= endTime) {
      newErrors.endTime = "Pabaigos laikas turi būti vėlesnis nei pradžios";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!validate()) throw new Error("Validation failed");

      const assigneeProfile = profiles.find(p => p.id === assigneeId);
      const eventData = {
        title: title.trim(),
        description: description.trim() || null,
        date,
        assignee: assigneeProfile?.full_name || "",
        user_id: assigneeId,
        urgency,
        start_time: startTime.trim() || null,
        end_time: endTime.trim() || null,
      };

      if (event) {
        const { error } = await supabase
          .from("events")
          .update(eventData)
          .eq("id", event.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("events")
          .insert([eventData]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success(event ? "Įvykis atnaujintas" : "Įvykis sukurtas");
      onClose();
    },
    onError: (error) => {
      console.error("Save error:", error);
      toast.error("Nepavyko išsaugoti įvykio");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!event) return;
      const { error } = await supabase
        .from("events")
        .delete()
        .eq("id", event.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success("Įvykis ištrintas");
      onClose();
    },
    onError: (error) => {
      console.error("Delete error:", error);
      toast.error("Nepavyko ištrinti įvykio");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  const handleDelete = () => {
    if (confirm("Ar tikrai norite ištrinti šį įvykį?")) {
      deleteMutation.mutate();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{event ? "Redaguoti įvykį" : "Pridėti įvykį"}</DialogTitle>
          <DialogDescription>
            {event ? "Atnaujinti įvykio informaciją" : "Sukurti naują įvykį"}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">
              Pavadinimas <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Įvykio pavadinimas"
              maxLength={120}
              className={errors.title ? "border-destructive" : ""}
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">
              Data <span className="text-destructive">*</span>
            </Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={errors.date ? "border-destructive" : ""}
            />
            {errors.date && (
              <p className="text-xs text-destructive">{errors.date}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Pradžios laikas</Label>
              <Input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                placeholder="08:00"
                className={errors.startTime ? "border-destructive" : ""}
              />
              {errors.startTime && (
                <p className="text-xs text-destructive">{errors.startTime}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="endTime">Pabaigos laikas</Label>
              <Input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                placeholder="10:00"
                className={errors.endTime ? "border-destructive" : ""}
              />
              {errors.endTime && (
                <p className="text-xs text-destructive">{errors.endTime}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="assignee">
              Atsakingas <span className="text-destructive">*</span>
            </Label>
            <Select value={assigneeId} onValueChange={setAssigneeId}>
              <SelectTrigger id="assignee">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {profiles.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>
              Skubumas <span className="text-destructive">*</span>
            </Label>
            <div className="flex gap-2">
              {urgencyOptions.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  variant="outline"
                  onClick={() => setUrgency(option.value)}
                  className={cn(
                    "flex-1",
                    urgency === option.value && "border-primary bg-accent"
                  )}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Aprašymas</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Įvykio aprašymas (neprivaloma)"
              maxLength={2000}
              rows={4}
              className={errors.description ? "border-destructive" : ""}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description}</p>
            )}
          </div>

          <DialogFooter className="flex gap-2">
            {event && (
              <Button
                type="button"
                variant="destructive"
                size="icon"
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="mr-auto"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose}>
              Atšaukti
            </Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saugoma..." : event ? "Atnaujinti" : "Sukurti"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
