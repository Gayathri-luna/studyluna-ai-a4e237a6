DROP POLICY IF EXISTS "public read scribd" ON public.scribd_resources;
REVOKE SELECT ON public.scribd_resources FROM anon, PUBLIC;
GRANT SELECT ON public.scribd_resources TO authenticated;