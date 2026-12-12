ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS course_name text,
  ADD COLUMN IF NOT EXISTS onboarding_completed_at timestamptz;

UPDATE public.profiles
SET onboarding_completed_at = COALESCE(created_at, now())
WHERE onboarding_completed_at IS NULL;

ALTER TABLE public.feed_preferences
  ADD COLUMN IF NOT EXISTS career_target_year integer;