import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Plus, LogOut, Calendar } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { ProjectModal } from "@/components/project/ProjectModal";
import { ProjectBoard } from "@/components/project/ProjectBoard";
import { useNavigate } from "react-router-dom";
import type { Project } from "@/types/project";
import type { Profile } from "@/types/calendar";

const Projektai = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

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
        <div className="mx-auto max-w-[1600px] px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-semibold">Projektai</h1>
              {profile && (
                <span className="text-sm text-muted-foreground">
                  {profile.full_name}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/calendar")}
              >
                <Calendar className="mr-2 h-4 w-4" />
                Kalendorius
              </Button>
              <Button variant="outline" size="sm" onClick={signOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Atsijungti
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-6 py-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Visi Projektai</h2>
          <Button onClick={handleAddProject}>
            <Plus className="mr-2 h-4 w-4" />
            Naujas Projektas
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">Kraunama...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <p className="mb-4 text-muted-foreground">Projektų nerasta</p>
            <Button onClick={handleAddProject}>
              <Plus className="mr-2 h-4 w-4" />
              Sukurti pirmą projektą
            </Button>
          </div>
        ) : (
          <ProjectBoard
            projects={projects}
            profiles={profiles}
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
        profiles={profiles}
      />
    </div>
  );
};

export default Projektai;
