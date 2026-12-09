DROP POLICY IF EXISTS "signed-in users read notifications" ON public.notifications;
CREATE POLICY "users read matching notifications"
ON public.notifications
FOR SELECT
TO authenticated
USING (
  cardinality(branches) = 0
  OR EXISTS (
    SELECT 1
    FROM public.profiles AS p
    WHERE p.id = auth.uid()
      AND p.branch IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM unnest(notifications.branches) AS b(value)
        WHERE lower(b.value) = lower(p.branch)
      )
  )
);

DROP POLICY IF EXISTS "community posts are public" ON public.community_posts;
CREATE POLICY "read own posts"
ON public.community_posts
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
REVOKE SELECT ON public.community_posts FROM anon;