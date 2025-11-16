import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, LogOut, FolderKanban } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { CalendarGrid } from "@/components/calendar/CalendarGrid";
import { FilterBar } from "@/components/calendar/FilterBar";
import { EventModal } from "@/components/calendar/EventModal";
import { DayDrawer } from "@/components/calendar/DayDrawer";
import { UrgencyLegend } from "@/components/calendar/UrgencyLegend";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import type { Event, Profile } from "@/types/calendar";

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedAssignee, setSelectedAssignee] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showHighUrgencyOnly, setShowHighUrgencyOnly] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isDayDrawerOpen, setIsDayDrawerOpen] = useState(false);
  const [drawerDate, setDrawerDate] = useState<Date | null>(null);
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const { data: profiles = [] } = useQuery({
    queryKey: ["profiles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("full_name");
      if (error) throw error;
      return data as Profile[];
    },
  });

  const handlePreviousMonth = () => setCurrentDate(prev => {
    const newDate = new Date(prev);
    newDate.setMonth(newDate.getMonth() - 1);
    return newDate;
  });
  
  const handleNextMonth = () => setCurrentDate(prev => {
    const newDate = new Date(prev);
    newDate.setMonth(newDate.getMonth() + 1);
    return newDate;
  });

  const handleAddEvent = (date?: Date) => {
    setSelectedDate(date || null);
    setSelectedEvent(null);
    setIsEventModalOpen(true);
  };

  const handleEditEvent = (event: Event) => {
    setSelectedEvent(event);
    setIsEventModalOpen(true);
  };

  const handleDayClick = (date: Date) => {
    setDrawerDate(date);
    setIsDayDrawerOpen(true);
  };

  const handleEventModalClose = () => {
    setIsEventModalOpen(false);
    setSelectedDate(null);
    setSelectedEvent(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-card">
        <div className="mx-auto max-w-[1600px] px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 md:gap-4 min-w-0">
              <h1 className="text-sm md:text-xl font-semibold truncate">
                {isMobile ? "Calendar" : "Shared To-Do Calendar"}
              </h1>
              {profile && !isMobile && (
                <span className="text-sm text-muted-foreground truncate">
                  {profile.full_name}
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-1 md:gap-4">
              {/* Month Navigation */}
              <div className="flex items-center gap-1 md:gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handlePreviousMonth}
                  aria-label="Previous month"
                  className="h-8 w-8 md:h-10 md:w-10"
                >
                  <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
                </Button>
                <span className="min-w-[100px] md:min-w-[160px] text-center text-xs md:text-sm font-medium">
                  {format(currentDate, isMobile ? "MMM yy" : "MMMM yyyy")}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                  className="h-8 w-8 md:h-10 md:w-10"
                >
                  <ChevronRight className="h-4 w-4 md:h-5 md:w-5" />
                </Button>
              </div>

              {!isMobile && <UrgencyLegend />}

              <Button 
                onClick={() => handleAddEvent()}
                size={isMobile ? "icon" : "default"}
                className={isMobile ? "h-8 w-8" : ""}
              >
                <Plus className="h-4 w-4" />
                {!isMobile && <span className="ml-2">Add Event</span>}
              </Button>

              <Button
                variant="outline"
                size={isMobile ? "icon" : "sm"}
                onClick={() => navigate("/projektai")}
                className={isMobile ? "h-8 w-8" : ""}
              >
                <FolderKanban className="h-4 w-4" />
                {!isMobile && <span className="ml-2">Projektai</span>}
              </Button>

              <Button
                variant="outline"
                size={isMobile ? "icon" : "sm"}
                onClick={signOut}
                className={isMobile ? "h-8 w-8" : ""}
              >
                <LogOut className="h-4 w-4" />
                {!isMobile && <span className="ml-2">Atsijungti</span>}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-[1600px] px-4 md:px-6 py-3">
          <FilterBar
            profiles={profiles}
            selectedAssignee={selectedAssignee}
            onAssigneeChange={setSelectedAssignee}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            showHighUrgencyOnly={showHighUrgencyOnly}
            onHighUrgencyToggle={setShowHighUrgencyOnly}
          />
        </div>
      </div>

      {/* Calendar Grid */}
      <main className="mx-auto max-w-[1600px] p-3 md:p-6">
        <CalendarGrid
          currentDate={currentDate}
          profiles={profiles}
          selectedAssignee={selectedAssignee}
          searchQuery={searchQuery}
          showHighUrgencyOnly={showHighUrgencyOnly}
          onDayClick={handleDayClick}
          onEventClick={handleEditEvent}
        />
      </main>

      {/* Event Modal */}
      <EventModal
        profiles={profiles}
        isOpen={isEventModalOpen}
        onClose={handleEventModalClose}
        event={selectedEvent}
        prefilledDate={selectedDate}
      />

      {/* Day Drawer */}
      <DayDrawer
        profiles={profiles}
        isOpen={isDayDrawerOpen}
        onClose={() => setIsDayDrawerOpen(false)}
        date={drawerDate}
        onAddEvent={handleAddEvent}
        onEditEvent={handleEditEvent}
        selectedAssignee={selectedAssignee}
        searchQuery={searchQuery}
        showHighUrgencyOnly={showHighUrgencyOnly}
      />
    </div>
  );
};

export default Calendar;
