-- Restrict gallery interactions to projects that are actually visible.
-- A known UUID must not let a signed-in user vote, comment on, or report a private draft.

DROP POLICY IF EXISTS "Signed-in students vote once" ON public.project_votes;
CREATE POLICY "Signed-in students vote on published projects"
  ON public.project_votes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1
      FROM public.student_projects p
      WHERE p.id = project_votes.project_id
        AND p.review_status = 'published'
        AND p.visibility IN ('public', 'unlisted')
    )
  );

DROP POLICY IF EXISTS "Signed-in students comment" ON public.project_comments;
CREATE POLICY "Signed-in students comment on published projects"
  ON public.project_comments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1
      FROM public.student_projects p
      WHERE p.id = project_comments.project_id
        AND p.review_status = 'published'
        AND p.visibility IN ('public', 'unlisted')
    )
  );

DROP POLICY IF EXISTS "Students file their own reports" ON public.project_reports;
CREATE POLICY "Students report published projects"
  ON public.project_reports
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = reporter_id
    AND EXISTS (
      SELECT 1
      FROM public.student_projects p
      WHERE p.id = project_reports.project_id
        AND p.review_status = 'published'
        AND p.visibility IN ('public', 'unlisted')
    )
  );
