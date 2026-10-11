ALTER TABLE public.roadmaps ADD COLUMN IF NOT EXISTS published boolean NOT NULL DEFAULT true;
DROP POLICY IF EXISTS "roadmaps are public" ON public.roadmaps;
CREATE POLICY "published roadmaps are public" ON public.roadmaps FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "admins read all roadmaps" ON public.roadmaps FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));