import { format } from "date-fns";
import { lt } from "date-fns/locale";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { EventPill } from "./EventPill";
import type { Event, Profile } from "@/types/calendar";

interface DayDrawerProps {
  profiles: Profile[];
  isOpen: boolean;
  onClose: () => void;
  date: Date | null;
  onAddEvent: (date: Date) => void;
  onEditEvent: (event: Event) => void;
  selectedAssignee: string;
  searchQuery: string;
  showHighUrgencyOnly: boolean;
}

export const DayDrawer = ({
  profiles,
  isOpen,
  onClose,
  date,
  onAddEvent,
  onEditEvent,
  selectedAssignee,
  searchQuery,
  showHighUrgencyOnly,
}: DayDrawerProps) => {
  const dateStr = date ? format(date, "yyyy-MM-dd") : "";

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["events", dateStr],
    queryFn: async () => {
      if (!date) return [];
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("date", dateStr)
        .order("urgency", { ascending: false })
        .order("created_at", { ascending: true });
      
      if (error) throw error;
      return data as Event[];
    },
    enabled: !!date && isOpen,
  });

  // Apply filters and sort by time
  const filteredEvents = events
    .filter((event) => {
      if (selectedAssignee !== "All" && event.user_id !== selectedAssignee) return false;
      if (searchQuery && !event.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (showHighUrgencyOnly && event.urgency !== "high") return false;
      return true;
    })
    .sort((a, b) => {
      // Events with time come first
      if (a.start_time && !b.start_time) return -1;
      if (!a.start_time && b.start_time) return 1;
      
      // Both have time - sort by start_time
      if (a.start_time && b.start_time) {
        return a.start_time.localeCompare(b.start_time);
      }
      
      // Neither has time - maintain original order (by urgency and created_at)
      return 0;
    });

  if (!date) return null;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{format(date, "MMMM d, yyyy", { locale: lt })}</SheetTitle>
          <SheetDescription>
            {filteredEvents.length === 0 
              ? "Nėra įvykių šiai dienai"
              : `${filteredEvents.length} įvyki${filteredEvents.length === 1 ? "s" : "ai/-ų"}`
            }
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 flex flex-col gap-4 h-[calc(100vh-12rem)]">
          <Button onClick={() => onAddEvent(date)} className="w-full flex-shrink-0">
            <Plus className="mr-2 h-4 w-4" />
            Pridėti įvykį
          </Button>

          <div className="overflow-y-auto flex-1 pr-2">
            {isLoading ? (
              <div className="space-y-2">
                <div className="h-12 rounded bg-muted/50 animate-pulse" />
                <div className="h-12 rounded bg-muted/50 animate-pulse" />
                <div className="h-12 rounded bg-muted/50 animate-pulse" />
              </div>
            ) : (
              <div className="space-y-2">
                {filteredEvents.map((event) => (
                  <div key={event.id} className="rounded-lg border border-border bg-card p-3">
                    <EventPill event={event} onClick={() => onEditEvent(event)} />
                    {event.description && (
                      <p className="mt-2 text-xs text-muted-foreground">{event.description}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
