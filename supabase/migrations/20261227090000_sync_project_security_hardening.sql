-- Keep Supabase CLI migration history aligned with the Drizzle security hardening.
-- This migration is additive and idempotent. It is NOT applied to production by this commit.

-- Restrict role checks to the signed-in caller's own role records.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() = _user_id
    AND EXISTS (
      SELECT 1
      FROM public.user_roles
      WHERE user_id = _user_id
        AND role = _role
    )
$$;

REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

-- Prevent non-admin users from publishing projects by changing review_status.
CREATE OR REPLACE FUNCTION public.guard_student_project_publish()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.review_status = 'published' THEN
    IF TG_OP = 'INSERT' THEN
      IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
        RAISE EXCEPTION 'Only administrators can publish student projects.' USING ERRCODE = '42501';
      END IF;
    ELSIF OLD.review_status IS DISTINCT FROM 'published'
      AND NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
      RAISE EXCEPTION 'Only administrators can publish student projects.' USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_student_project_publish ON public.student_projects;
CREATE TRIGGER guard_student_project_publish
BEFORE INSERT OR UPDATE OF review_status ON public.student_projects
FOR EACH ROW
EXECUTE FUNCTION public.guard_student_project_publish();

-- A project-file row must belong to both the caller and a project owned by them.
DROP POLICY IF EXISTS "Owners manage their own project files" ON public.project_files;
DROP POLICY IF EXISTS "Owners manage files on their own projects" ON public.project_files;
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

-- Only allow interactions with projects visible in the public gallery.
DROP POLICY IF EXISTS "Signed-in students vote once" ON public.project_votes;
DROP POLICY IF EXISTS "Signed-in students vote on published projects" ON public.project_votes;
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
DROP POLICY IF EXISTS "Signed-in students comment on published projects" ON public.project_comments;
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
DROP POLICY IF EXISTS "Students report published projects" ON public.project_reports;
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

-- Keep the Scribd catalogue available only to signed-in users.
DROP POLICY IF EXISTS "public read scribd" ON public.scribd_resources;
REVOKE SELECT ON public.scribd_resources FROM anon, PUBLIC;
GRANT SELECT ON public.scribd_resources TO authenticated;

-- Derive helpful_count from actual vote rows rather than trusting client input.
CREATE OR REPLACE FUNCTION public.set_student_project_helpful_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  SELECT count(*)::integer
    INTO NEW.helpful_count
    FROM public.project_votes
   WHERE project_id = NEW.id;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.set_student_project_helpful_count() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS student_project_helpful_count_from_votes ON public.student_projects;
CREATE TRIGGER student_project_helpful_count_from_votes
BEFORE INSERT OR UPDATE ON public.student_projects
FOR EACH ROW
EXECUTE FUNCTION public.set_student_project_helpful_count();

UPDATE public.student_projects AS p
   SET helpful_count = (
     SELECT count(*)::integer
       FROM public.project_votes AS v
      WHERE v.project_id = p.id
   )
 WHERE p.helpful_count IS DISTINCT FROM (
     SELECT count(*)::integer
       FROM public.project_votes AS v
      WHERE v.project_id = p.id
   );
