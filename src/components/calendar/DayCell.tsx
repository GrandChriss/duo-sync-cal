import { format, isToday } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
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

  const visibleEvents = filteredEvents.slice(0, 15); // Show up to 15 events (3 columns × 5 rows)

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high':
        return 'bg-[hsl(var(--urgency-high))]';
      case 'medium':
        return 'bg-[hsl(var(--urgency-medium))]';
      case 'low':
        return 'bg-[hsl(var(--urgency-low))]';
      default:
        return 'bg-muted';
    }
  };

  return (
    <button
      onClick={() => onDayClick(date)}
      className={cn(
        "min-h-[100px] md:min-h-[110px] lg:min-h-[120px] border-border p-2 transition-colors hover:bg-calendar-hover w-full text-left group flex flex-col",
        !isLastInRow && "border-r",
        !isLastRow && "border-b",
        !isCurrentMonth && "bg-muted/20",
        isToday(date) && "bg-calendar-today/5"
      )}
    >
      <div className="flex-shrink-0 flex h-7 w-full items-center justify-center text-sm mb-1.5">
        <span
          className={cn(
            "font-medium flex h-7 w-7 items-center justify-center",
            !isCurrentMonth && "text-calendar-other-month",
            isToday(date) && "rounded-full bg-calendar-today text-primary-foreground"
          )}
        >
          {format(date, "d")}
        </span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1.5 md:gap-2">
          <div className="space-y-1">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-1 rounded-full bg-muted/50 animate-pulse w-[90%]" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1.5 md:gap-2">
            {/* Column 1 - visible on all devices */}
            <div className="space-y-1 flex-1">
              {visibleEvents
                .slice(0, 5)
                .map((event) => (
                  <div
                    key={event.id}
                    className={cn(
                      "h-1 rounded-full transition-all w-[90%]",
                      getUrgencyColor(event.urgency)
                    )}
                    title={event.title}
                  />
                ))}
              {/* Fill empty slots to maintain layout */}
              {[...Array(Math.max(0, 5 - visibleEvents.slice(0, 5).length))].map((_, idx) => (
                <div key={`empty-${idx}`} className="h-1" />
              ))}
            </div>

            {/* Column 2 - visible on tablet and desktop */}
            <div className="hidden md:block space-y-1 flex-1">
              {visibleEvents
                .slice(5, 10)
                .map((event) => (
                  <div
                    key={event.id}
                    className={cn(
                      "h-1 rounded-full transition-all w-[90%]",
                      getUrgencyColor(event.urgency)
                    )}
                    title={event.title}
                  />
                ))}
              {/* Fill empty slots to maintain layout */}
              {[...Array(Math.max(0, 5 - visibleEvents.slice(5, 10).length))].map((_, idx) => (
                <div key={`empty-${idx}`} className="h-1" />
              ))}
            </div>

            {/* Column 3 - visible only on desktop */}
            <div className="hidden lg:block space-y-1 flex-1">
              {visibleEvents
                .slice(10, 15)
                .map((event) => (
                  <div
                    key={event.id}
                    className={cn(
                      "h-1 rounded-full transition-all w-[90%]",
                      getUrgencyColor(event.urgency)
                    )}
                    title={event.title}
                  />
                ))}
              {/* Fill empty slots to maintain layout */}
              {[...Array(Math.max(0, 5 - visibleEvents.slice(10, 15).length))].map((_, idx) => (
                <div key={`empty-${idx}`} className="h-1" />
              ))}
            </div>
          </div>
          
          {/* Show "more" count - responsive based on device */}
          {/* Mobile: show if more than 5 events */}
          {filteredEvents.length > 5 && (
            <div className="md:hidden mt-2 text-[10px] leading-tight text-muted-foreground text-center">
              +{filteredEvents.length - 5} more
            </div>
          )}
          {/* Tablet: show if more than 10 events */}
          {filteredEvents.length > 10 && (
            <div className="hidden md:block lg:hidden mt-2 text-[10px] leading-tight text-muted-foreground text-center">
              +{filteredEvents.length - 10} more
            </div>
          )}
          {/* Desktop: show if more than 15 events */}
          {filteredEvents.length > 15 && (
            <div className="hidden lg:block mt-2 text-[10px] leading-tight text-muted-foreground text-center">
              +{filteredEvents.length - 15} more
            </div>
          )}
        </>
      )}
    </button>
  );
};
