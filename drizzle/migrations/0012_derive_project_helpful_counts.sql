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