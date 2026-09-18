-- Trigger helper must not be callable through the API
REVOKE ALL ON FUNCTION public.sync_project_counters() FROM anon, authenticated, PUBLIC;

-- Private storage for project reports, images and diagrams.
-- Files live under <user_id>/<project_id>/<file>, so the first path segment is the owner.
CREATE POLICY "Students upload their own project files"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'student-projects' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Students read their own project files"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'student-projects'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(), 'admin'))
  );

CREATE POLICY "Students update their own project files"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'student-projects' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'student-projects' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Students and admins delete project files"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'student-projects'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(), 'admin'))
  );