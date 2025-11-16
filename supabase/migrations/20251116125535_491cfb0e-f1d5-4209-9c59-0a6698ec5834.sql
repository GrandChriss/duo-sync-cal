-- Add archived field to projects table
ALTER TABLE public.projects 
ADD COLUMN archived BOOLEAN NOT NULL DEFAULT false;