DROP POLICY IF EXISTS "Owners manage their own project files" ON public.project_files;

CREATE POLICY "Owners manage files on their own projects"
  ON public.project_files
  FOR ALL
  TO authenticated
  USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1
      FROM public.student_projects p
      WHERE p.id = project_files.project_id
        AND p.user_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1
      FROM public.student_projects p
      WHERE p.id = project_files.project_id
        AND p.user_id = auth.uid()
    )
  );