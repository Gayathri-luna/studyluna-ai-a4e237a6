-- Student Projects: submissions, files, gallery interactions, reports

CREATE TABLE public.student_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  display_name text,
  anonymous boolean NOT NULL DEFAULT false,
  branch text,
  year_semester text,
  category text,
  project_type text NOT NULL DEFAULT 'mini',
  problem_statement text,
  description text,
  technologies text[] NOT NULL DEFAULT '{}',
  components text[] NOT NULL DEFAULT '{}',
  steps text[] NOT NULL DEFAULT '{}',
  expected_result text,
  final_result text,
  github_url text,
  demo_video_url text,
  project_status text NOT NULL DEFAULT 'idea',
  visibility text NOT NULL DEFAULT 'private',
  review_status text NOT NULL DEFAULT 'draft',
  review_note text,
  duplicate_warning jsonb,
  outdated boolean NOT NULL DEFAULT false,
  helpful_count integer NOT NULL DEFAULT 0,
  comment_count integer NOT NULL DEFAULT 0,
  report_count integer NOT NULL DEFAULT 0,
  submitted_at timestamptz,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT student_projects_type_check CHECK (project_type IN ('mini','major','academic','personal')),
  CONSTRAINT student_projects_status_check CHECK (project_status IN ('idea','in_progress','completed')),
  CONSTRAINT student_projects_visibility_check CHECK (visibility IN ('private','unlisted','public')),
  CONSTRAINT student_projects_review_check CHECK (review_status IN ('draft','submitted','under_review','changes_requested','rejected','approved','published','hidden'))
);

CREATE INDEX student_projects_user_idx ON public.student_projects (user_id);
CREATE INDEX student_projects_public_idx ON public.student_projects (review_status, visibility, published_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_projects TO authenticated;
GRANT SELECT ON public.student_projects TO anon;
GRANT ALL ON public.student_projects TO service_role;
ALTER TABLE public.student_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their own projects"
  ON public.student_projects FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Published projects are readable by anyone"
  ON public.student_projects FOR SELECT TO anon, authenticated
  USING (review_status = 'published' AND visibility IN ('public','unlisted'));

CREATE POLICY "Admins read every project"
  ON public.student_projects FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update every project"
  ON public.student_projects FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins delete projects"
  ON public.student_projects FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Files attached to a project (stored in the private student-projects bucket)
CREATE TABLE public.project_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.student_projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  kind text NOT NULL DEFAULT 'image',
  path text NOT NULL,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL,
  fingerprint text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT project_files_kind_check CHECK (kind IN ('report','image','diagram','demo'))
);

CREATE INDEX project_files_project_idx ON public.project_files (project_id);
CREATE INDEX project_files_fingerprint_idx ON public.project_files (fingerprint);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_files TO authenticated;
GRANT SELECT ON public.project_files TO anon;
GRANT ALL ON public.project_files TO service_role;
ALTER TABLE public.project_files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their own project files"
  ON public.project_files FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Files of published projects are listable"
  ON public.project_files FOR SELECT TO anon, authenticated
  USING (EXISTS (
    SELECT 1 FROM public.student_projects p
    WHERE p.id = project_files.project_id
      AND p.review_status = 'published'
      AND p.visibility IN ('public','unlisted')
  ));

CREATE POLICY "Admins read every project file"
  ON public.project_files FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins delete project files"
  ON public.project_files FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Helpful votes
CREATE TABLE public.project_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.student_projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, user_id)
);

GRANT SELECT, INSERT, DELETE ON public.project_votes TO authenticated;
GRANT ALL ON public.project_votes TO service_role;
ALTER TABLE public.project_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in students vote once"
  ON public.project_votes FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Students remove their own vote"
  ON public.project_votes FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Students read their own votes"
  ON public.project_votes FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- Questions and comments
CREATE TABLE public.project_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.student_projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  author_name text,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX project_comments_project_idx ON public.project_comments (project_id, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_comments TO authenticated;
GRANT SELECT ON public.project_comments TO anon;
GRANT ALL ON public.project_comments TO service_role;
ALTER TABLE public.project_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Comments on published projects are public"
  ON public.project_comments FOR SELECT TO anon, authenticated
  USING (EXISTS (
    SELECT 1 FROM public.student_projects p
    WHERE p.id = project_comments.project_id
      AND p.review_status = 'published'
      AND p.visibility IN ('public','unlisted')
  ));

CREATE POLICY "Signed-in students comment"
  ON public.project_comments FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authors edit their own comments"
  ON public.project_comments FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authors and admins delete comments"
  ON public.project_comments FOR DELETE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- Reports
CREATE TABLE public.project_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.student_projects(id) ON DELETE CASCADE,
  reporter_id uuid NOT NULL,
  reason text NOT NULL,
  details text,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT project_reports_status_check CHECK (status IN ('open','reviewed','dismissed'))
);

CREATE INDEX project_reports_project_idx ON public.project_reports (project_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_reports TO authenticated;
GRANT ALL ON public.project_reports TO service_role;
ALTER TABLE public.project_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students file their own reports"
  ON public.project_reports FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Reporters and admins read reports"
  ON public.project_reports FOR SELECT TO authenticated
  USING (auth.uid() = reporter_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update reports"
  ON public.project_reports FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Timestamps and counters
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER student_projects_updated_at
  BEFORE UPDATE ON public.student_projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.sync_project_counters()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  pid uuid := COALESCE(NEW.project_id, OLD.project_id);
BEGIN
  UPDATE public.student_projects p SET
    helpful_count = (SELECT count(*) FROM public.project_votes v WHERE v.project_id = pid),
    comment_count = (SELECT count(*) FROM public.project_comments c WHERE c.project_id = pid),
    report_count = (SELECT count(*) FROM public.project_reports r WHERE r.project_id = pid AND r.status = 'open')
  WHERE p.id = pid;
  RETURN NULL;
END;
$$;

CREATE TRIGGER project_votes_counters
  AFTER INSERT OR DELETE ON public.project_votes
  FOR EACH ROW EXECUTE FUNCTION public.sync_project_counters();

CREATE TRIGGER project_comments_counters
  AFTER INSERT OR DELETE ON public.project_comments
  FOR EACH ROW EXECUTE FUNCTION public.sync_project_counters();

CREATE TRIGGER project_reports_counters
  AFTER INSERT OR UPDATE OR DELETE ON public.project_reports
  FOR EACH ROW EXECUTE FUNCTION public.sync_project_counters();