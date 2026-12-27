-- Prevent project owners from changing moderation-controlled fields.
-- Owners retain normal editing rights through the existing RLS policy, but
-- publication, review decisions, moderation notes, and counters stay trusted.

CREATE OR REPLACE FUNCTION public.prevent_project_moderation_field_tampering()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- Service-role operations and requests without an end-user JWT are trusted.
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF NEW.user_id IS DISTINCT FROM OLD.user_id
    OR NEW.review_status IS DISTINCT FROM OLD.review_status
    OR NEW.review_note IS DISTINCT FROM OLD.review_note
    OR NEW.duplicate_warning IS DISTINCT FROM OLD.duplicate_warning
    OR NEW.outdated IS DISTINCT FROM OLD.outdated
    OR NEW.helpful_count IS DISTINCT FROM OLD.helpful_count
    OR NEW.comment_count IS DISTINCT FROM OLD.comment_count
    OR NEW.report_count IS DISTINCT FROM OLD.report_count
    OR NEW.submitted_at IS DISTINCT FROM OLD.submitted_at
    OR NEW.published_at IS DISTINCT FROM OLD.published_at
    OR NEW.created_at IS DISTINCT FROM OLD.created_at
  THEN
    RAISE EXCEPTION 'Project moderation fields can only be changed by an administrator'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS prevent_project_moderation_field_tampering
  ON public.student_projects;

CREATE TRIGGER prevent_project_moderation_field_tampering
  BEFORE UPDATE ON public.student_projects
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_project_moderation_field_tampering();
