-- Create storage bucket for project files
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'project-files',
  'project-files',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf']
);

-- Create table to track uploaded files
CREATE TABLE public.project_files (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  stage TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  user_id UUID
);

-- Enable RLS
ALTER TABLE public.project_files ENABLE ROW LEVEL SECURITY;

-- RLS policies for project_files
CREATE POLICY "Users can view all project files"
  ON public.project_files
  FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can upload project files"
  ON public.project_files
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete project files"
  ON public.project_files
  FOR DELETE
  USING (auth.uid() IS NOT NULL);

-- Storage policies
CREATE POLICY "Anyone can view project files"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'project-files');

CREATE POLICY "Authenticated users can upload project files"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'project-files' AND auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete project files"
  ON storage.objects
  FOR DELETE
  USING (bucket_id = 'project-files' AND auth.uid() IS NOT NULL);

-- Create index for faster queries
CREATE INDEX idx_project_files_project_id ON public.project_files(project_id);
CREATE INDEX idx_project_files_stage ON public.project_files(stage);