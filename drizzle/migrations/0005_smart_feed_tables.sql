ALTER TABLE public.opportunities ADD COLUMN IF NOT EXISTS required_skills text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.opportunities ADD COLUMN IF NOT EXISTS source_verified boolean NOT NULL DEFAULT false;
ALTER TABLE public.opportunities ADD COLUMN IF NOT EXISTS source_name text;
ALTER TABLE public.opportunities ADD COLUMN IF NOT EXISTS remote boolean NOT NULL DEFAULT false;

CREATE TABLE public.feed_preferences (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  education_level text,
  academic_year text,
  skills text[] NOT NULL DEFAULT '{}',
  interests text[] NOT NULL DEFAULT '{}',
  career_goal text,
  categories text[] NOT NULL DEFAULT '{}',
  digest_frequency text NOT NULL DEFAULT 'daily',
  language text NOT NULL DEFAULT 'english',
  location_consent boolean NOT NULL DEFAULT false,
  city text,
  state text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  category text,
  description text,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.podcasts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL,
  youtube_url text NOT NULL,
  channel_name text,
  published boolean NOT NULL DEFAULT false,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.feed_preferences TO authenticated;
GRANT ALL ON public.feed_preferences TO service_role;
GRANT SELECT ON public.skills TO authenticated, anon;
GRANT INSERT, UPDATE, DELETE ON public.skills TO authenticated;
GRANT ALL ON public.skills TO service_role;
GRANT SELECT ON public.podcasts TO authenticated, anon;
GRANT INSERT, UPDATE, DELETE ON public.podcasts TO authenticated;
GRANT ALL ON public.podcasts TO service_role;
GRANT SELECT ON public.opportunities TO authenticated;
GRANT SELECT ON public.opportunities TO anon;

ALTER TABLE public.feed_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.podcasts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own feed preferences"
  ON public.feed_preferences FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Anyone can read published skills"
  ON public.skills FOR SELECT TO anon, authenticated
  USING (published = true);

CREATE POLICY "Admins manage skills"
  ON public.skills FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can read published podcasts"
  ON public.podcasts FOR SELECT TO anon, authenticated
  USING (published = true);

CREATE POLICY "Admins manage podcasts"
  ON public.podcasts FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER set_feed_preferences_updated_at BEFORE UPDATE ON public.feed_preferences
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER set_podcasts_updated_at BEFORE UPDATE ON public.podcasts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();