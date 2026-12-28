DROP POLICY IF EXISTS "Students report published projects" ON public.project_reports;
DROP POLICY IF EXISTS "Students file their own reports" ON public.project_reports;
CREATE POLICY "Students file their own reports"
  ON public.project_reports
  FOR INSERT
  TO authenticated
  WITH CHECK (reporter_id = (select auth.uid()));