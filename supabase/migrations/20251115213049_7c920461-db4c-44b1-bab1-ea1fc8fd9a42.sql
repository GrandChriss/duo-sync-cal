-- Add customer fields, pricing, and modify projects table
ALTER TABLE public.projects
  DROP COLUMN description,
  ADD COLUMN customer_name TEXT,
  ADD COLUMN customer_address TEXT,
  ADD COLUMN customer_phone TEXT,
  ADD COLUMN customer_additional_info TEXT,
  ADD COLUMN project_price DECIMAL(10, 2),
  ADD COLUMN expenses_price DECIMAL(10, 2) DEFAULT 0,
  ALTER COLUMN user_id DROP NOT NULL;

-- Update RLS policies to allow viewing and managing projects without user_id requirement
DROP POLICY IF EXISTS "Users can create their own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can update their own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can delete their own projects" ON public.projects;

CREATE POLICY "Authenticated users can create projects" 
ON public.projects 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update projects" 
ON public.projects 
FOR UPDATE 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete projects" 
ON public.projects 
FOR DELETE 
USING (auth.uid() IS NOT NULL);