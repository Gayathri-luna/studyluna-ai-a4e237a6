DROP POLICY IF EXISTS "own plan tasks" ON public.study_plan_tasks;
CREATE POLICY "own plan tasks"
  ON public.study_plan_tasks
  FOR ALL
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (
    user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.study_plans AS p
      WHERE p.id = study_plan_tasks.plan_id
        AND p.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "own messages" ON public.chat_messages;
CREATE POLICY "own messages"
  ON public.chat_messages
  FOR ALL
  TO authenticated
  USING (
    user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.chat_threads AS t
      WHERE t.id = chat_messages.thread_id
        AND t.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.chat_threads AS t
      WHERE t.id = chat_messages.thread_id
        AND t.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Signed-in students vote once" ON public.project_votes;
DROP POLICY IF EXISTS "Signed-in students vote on published projects" ON public.project_votes;
CREATE POLICY "Signed-in students vote on published projects"
  ON public.project_votes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.student_projects AS p
      WHERE p.id = project_votes.project_id
        AND p.review_status = 'published'
        AND p.visibility IN ('public', 'unlisted')
    )
  );

DROP POLICY IF EXISTS "Authors edit their own comments" ON public.project_comments;
CREATE POLICY "Authors edit their own comments"
  ON public.project_comments
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (
    user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.student_projects AS p
      WHERE p.id = project_comments.project_id
        AND p.review_status = 'published'
        AND p.visibility IN ('public', 'unlisted')
    )
  );

CREATE OR REPLACE FUNCTION public.guard_student_project_published_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF auth.role() = 'service_role'
     OR public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.published_at IS NOT NULL THEN
      RAISE EXCEPTION 'Only administrators can set project publication time.' USING ERRCODE = '42501';
    END IF;
  ELSIF NEW.published_at IS DISTINCT FROM OLD.published_at THEN
    RAISE EXCEPTION 'Only administrators can change project publication time.' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_student_project_published_at() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS student_projects_published_at_guard ON public.student_projects;
CREATE TRIGGER student_projects_published_at_guard
  BEFORE INSERT OR UPDATE OF published_at ON public.student_projects
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_student_project_published_at();