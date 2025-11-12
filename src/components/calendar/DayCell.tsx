import { format, isToday } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { EventPill } from "./EventPill";
import { cn } from "@/lib/utils";
import type { Event, Profile } from "@/types/calendar";

interface DayCellProps {
  date: Date;
  isCurrentMonth: boolean;
  profiles: Profile[];
  selectedAssignee: string;
  searchQuery: string;
  showHighUrgencyOnly: boolean;
  onDayClick: (date: Date) => void;
  onEventClick: (event: Event) => void;
  isLastInRow: boolean;
  isLastRow: boolean;
}

export const DayCell = ({
  date,
  isCurrentMonth,
  profiles,
  selectedAssignee,
  searchQuery,
  showHighUrgencyOnly,
  onDayClick,
  onEventClick,
  isLastInRow,
  isLastRow,
}: DayCellProps) => {
  const dateStr = format(date, "yyyy-MM-dd");
  
  const { data: events = [], isLoading } = useQuery({
    queryKey: ["events", dateStr],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("date", dateStr)
        .order("urgency", { ascending: false })
        .order("created_at", { ascending: true });
      
      if (error) throw error;
      return data as Event[];
    },
  });

  // Apply filters
  const filteredEvents = events.filter((event) => {
    if (selectedAssignee !== "All" && event.user_id !== selectedAssignee) return false;
    if (searchQuery && !event.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (showHighUrgencyOnly && event.urgency !== "high") return false;
    return true;
  });

  const visibleEvents = filteredEvents.slice(0, 3);
  const remainingCount = filteredEvents.length - 3;

  return (
    <div
      className={cn(
        "min-h-[120px] border-border p-2 transition-colors hover:bg-calendar-hover",
        !isLastInRow && "border-r",
        !isLastRow && "border-b",
        !isCurrentMonth && "bg-muted/20",
        isToday(date) && "bg-calendar-today/5"
      )}
    >
      <button
        onClick={() => onDayClick(date)}
        className="mb-2 flex h-7 w-7 items-center justify-center rounded text-sm transition-colors hover:bg-accent"
      >
        <span
          className={cn(
            "font-medium",
            !isCurrentMonth && "text-calendar-other-month",
            isToday(date) && "flex h-7 w-7 items-center justify-center rounded-full bg-calendar-today text-primary-foreground"
          )}
        >
          {format(date, "d")}
        </span>
      </button>

      <div className="space-y-1">
        {isLoading ? (
          <div className="space-y-1">
            <div className="h-6 rounded bg-muted/50 animate-pulse" />
            <div className="h-6 rounded bg-muted/50 animate-pulse" />
          </div>
        ) : (
          <>
            {visibleEvents.map((event) => (
              <EventPill
                key={event.id}
                event={event}
                onClick={() => onEventClick(event)}
              />
            ))}
            {remainingCount > 0 && (
              <button
                onClick={() => onDayClick(date)}
                className="w-full rounded px-2 py-1 text-left text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              >
                +{remainingCount} more
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
