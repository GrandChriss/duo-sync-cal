import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Plus, LogOut, Calendar, Archive, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { ProjectModal } from "@/components/project/ProjectModal";
import { ProjectBoard } from "@/components/project/ProjectBoard";
import { useNavigate } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useIsMobile } from "@/hooks/use-mobile";
import type { Project, ProjectUrgency } from "@/types/project";

const Projektai = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [filterUrgency, setFilterUrgency] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("urgency");
  const [showArchived, setShowArchived] = useState(false);
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Project[];
    },
  });

  const filteredAndSortedProjects = useMemo(() => {
    // Filter by archived status
    let filtered = projects.filter((project) => project.archived === showArchived);

    // Filter by urgency
    if (filterUrgency !== "all") {
      filtered = filtered.filter((project) => project.urgency === filterUrgency);
    }

    // Sort - use creation date for archived, urgency for active by default
    const sorted = [...filtered].sort((a, b) => {
      const effectiveSortBy = showArchived && sortBy === "urgency" ? "created_at" : sortBy;
      
      switch (effectiveSortBy) {
        case "created_at":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "deadline":
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        case "urgency":
          const urgencyOrder: Record<ProjectUrgency, number> = { "Aukštas": 3, "Vidutinis": 2, "Mažas": 1 };
          return urgencyOrder[b.urgency as ProjectUrgency] - urgencyOrder[a.urgency as ProjectUrgency];
        default:
          return 0;
      }
    });

    return sorted;
  }, [projects, filterUrgency, sortBy, showArchived]);

  const deleteProjectMutation = useMutation({
    mutationFn: async (projectId: string) => {
      const { error } = await supabase
        .from("projects")
        .delete()
        .eq("id", projectId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  const handleAddProject = () => {
    setSelectedProject(null);
    setIsModalOpen(true);
  };

  const handleEditProject = (project: Project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  const handleDeleteProject = (projectId: string) => {
    if (confirm("Ar tikrai norite ištrinti šį projektą?")) {
      deleteProjectMutation.mutate(projectId);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border bg-card">
        <div className="mx-auto max-w-[1600px] px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 md:gap-4 min-w-0">
              <h1 className="text-sm md:text-xl font-semibold truncate">Innova projektai</h1>
              {profile && (
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground truncate">
                    {profile.full_name}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1 md:gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate("/calendar")}
                className="h-9 w-9 md:h-11 md:w-11"
                aria-label="Kalendorius"
              >
                <Calendar className="h-4 w-4 md:h-5 md:w-5" />
              </Button>
              <Button 
                variant="outline" 
                size="icon"
                onClick={signOut}
                className="h-9 w-9 md:h-11 md:w-11"
                aria-label="Atsijungti"
              >
                <LogOut className="h-4 w-4 md:h-5 md:w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 md:px-6 py-4 md:py-6">
        <div className="mb-4 md:mb-6">
          <div className="flex flex-row items-center justify-between gap-3 mb-4">
            <h2 className="text-xl md:text-2xl font-semibold">
              {showArchived ? "Archyvuoti projektai" : "Aktyvūs projektai"}
            </h2>
            <div className="flex gap-2">
              <Button 
                onClick={handleAddProject}
                size="icon"
                className="h-10 w-10"
                aria-label="Pridėti projektą"
              >
                <Plus className="h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowArchived(!showArchived)}
                className="h-10 w-10"
                aria-label={showArchived ? "Rodyti aktyvius" : "Rodyti archyvą"}
              >
                <Archive className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 md:gap-3">
            <div className="w-full sm:w-48">
              <Select value={filterUrgency} onValueChange={setFilterUrgency}>
                <SelectTrigger>
                  <SelectValue placeholder="Filtruoti pagal skubumą" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Visi</SelectItem>
                  <SelectItem value="Aukštas">Aukštas</SelectItem>
                  <SelectItem value="Vidutinis">Vidutinis</SelectItem>
                  <SelectItem value="Mažas">Mažas</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full sm:w-48">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Rūšiuoti pagal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="created_at">Sukūrimo data</SelectItem>
                  <SelectItem value="deadline">Terminas</SelectItem>
                  <SelectItem value="urgency">Skubumas</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">Kraunama...</p>
          </div>
        ) : filteredAndSortedProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <p className="mb-4 text-muted-foreground text-center">
              {showArchived 
                ? "Archyvuotų projektų nerasta" 
                : projects.filter(p => !p.archived).length === 0 
                  ? "Projektų nerasta" 
                  : "Nerasta projektų pagal pasirinktus filtrus"}
            </p>
            {!showArchived && projects.filter(p => !p.archived).length === 0 && (
              <Button onClick={handleAddProject}>
                <Plus className="mr-2 h-4 w-4" />
                Sukurti pirmą projektą
              </Button>
            )}
          </div>
        ) : (
          <ProjectBoard
            projects={filteredAndSortedProjects}
            onEdit={handleEditProject}
            onDelete={handleDeleteProject}
          />
        )}
      </main>

      <ProjectModal
        open={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedProject(null);
        }}
        project={selectedProject}
      />
    </div>
  );
};

export default Projektai;
