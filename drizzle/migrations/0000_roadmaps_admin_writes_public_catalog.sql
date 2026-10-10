GRANT SELECT ON public.roadmaps TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.roadmaps TO authenticated;
GRANT ALL ON public.roadmaps TO service_role;
ALTER TABLE public.roadmaps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins create roadmaps" ON public.roadmaps FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admins edit roadmaps" ON public.roadmaps FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admins delete roadmaps" ON public.roadmaps FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
COMMENT ON TABLE public.roadmaps IS 'Public educational roadmap catalog only. Never store student progress, saved plans, emails, or other personal data here. Writes restricted to verified admins.';