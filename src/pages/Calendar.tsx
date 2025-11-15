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
        <div className="mx-auto max-w-[1600px] px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-semibold">Shared To-Do Calendar</h1>
              {profile && (
                <span className="text-sm text-muted-foreground">
                  {profile.full_name}
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-4">
              {/* Month Navigation */}
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handlePreviousMonth}
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <span className="min-w-[160px] text-center text-sm font-medium">
                  {format(currentDate, "MMMM yyyy")}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>

              <UrgencyLegend />

              <Button onClick={() => handleAddEvent()}>
                <Plus className="mr-2 h-4 w-4" />
                Add Event
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/projektai")}
              >
                <FolderKanban className="mr-2 h-4 w-4" />
                Projektai
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={signOut}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Atsijungti
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-[1600px] px-6 py-3">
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
      <main className="mx-auto max-w-[1600px] p-6">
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
