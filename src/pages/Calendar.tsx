import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, LogOut, FolderKanban, CalendarDays, Building2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { CalendarGrid } from "@/components/calendar/CalendarGrid";
import { FilterBar } from "@/components/calendar/FilterBar";
import { EventModal } from "@/components/calendar/EventModal";
import { DayDrawer } from "@/components/calendar/DayDrawer";

import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import type { Event, Profile } from "@/types/calendar";

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedAssignee, setSelectedAssignee] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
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
            <div className="flex items-center gap-2 md:gap-6 min-w-0">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                <h1 className="text-sm md:text-xl font-semibold truncate">
                  {isMobile ? "Innova" : "Innova Workstation"}
                </h1>
              </div>
              {profile && !isMobile && (
                <span className="text-sm text-muted-foreground truncate">
                  {profile.full_name}
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-1 md:gap-2">
              {/* Add Event Button */}
              <Button
                onClick={() => handleAddEvent()}
                size="icon"
                className="h-8 w-8 md:h-10 md:w-10"
                aria-label="Add event"
              >
                <Plus className="h-4 w-4 md:h-5 md:w-5" />
              </Button>

              {/* Projects Button */}
              <Button
                variant="outline"
                onClick={() => navigate("/projektai")}
                size="icon"
                className="h-8 w-8 md:h-10 md:w-10"
                aria-label="Projects"
              >
                <FolderKanban className="h-4 w-4 md:h-5 md:w-5" />
              </Button>

              {/* Logout Button */}
              <Button
                variant="outline"
                onClick={signOut}
                size="icon"
                className="h-8 w-8 md:h-10 md:w-10"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4 md:h-5 md:w-5" />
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
          />
        </div>
      </div>

      {/* Month Navigation */}
      <div className="mx-auto max-w-[1600px] px-4 md:px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex-1" />
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePreviousMonth}
              aria-label="Previous month"
              className="h-8 w-8 md:h-10 md:w-10"
            >
              <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
            </Button>
            <span className="text-base md:text-lg font-medium min-w-[140px] text-center">
              {format(currentDate, "MMMM yyyy")}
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
          <div className="flex-1 flex justify-end">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentDate(new Date())}
              aria-label="Go to today"
              className="h-8 w-8 md:h-10 md:w-10"
            >
              <CalendarDays className="h-4 w-4 md:h-5 md:w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <main className="mx-auto max-w-[1600px] px-3 md:px-6 pt-1 pb-3 md:pb-6">
        <CalendarGrid
          currentDate={currentDate}
          profiles={profiles}
          selectedAssignee={selectedAssignee}
          searchQuery={searchQuery}
          showHighUrgencyOnly={false}
          onDayClick={handleDayClick}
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
        showHighUrgencyOnly={false}
      />
    </div>
  );
};

export default Calendar;
