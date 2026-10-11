ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS college text, ADD COLUMN IF NOT EXISTS city text, ADD COLUMN IF NOT EXISTS state text;

CREATE TABLE public.opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  type text NOT NULL CHECK (type IN ('internship','hackathon','competition','job','scholarship')),
  branches text[] NOT NULL DEFAULT '{}',
  city text,
  state text,
  deadline date NOT NULL,
  link text NOT NULL,
  description text,
  approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.opportunities TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.opportunities TO authenticated;
GRANT ALL ON public.opportunities TO service_role;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "approved opportunities are public" ON public.opportunities FOR SELECT TO anon, authenticated USING (approved = true);
CREATE POLICY "admins read all opportunities" ON public.opportunities FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins insert opportunities" ON public.opportunities FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins update opportunities" ON public.opportunities FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins delete opportunities" ON public.opportunities FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.opportunities (title, type, branches, city, state, deadline, link, description, approved) VALUES
('Sample: Web Development Summer Internship','internship','{cse,it}','Hyderabad','Telangana', CURRENT_DATE + 12,'https://example.com/web-internship','Sample listing for testing — 8-week remote-friendly web internship.', true),
('Sample: Smart India Style Hackathon','hackathon','{cse,ece,eee,it}','Bengaluru','Karnataka', CURRENT_DATE + 5,'https://example.com/hackathon','Sample listing — 36-hour hackathon on smart city problems.', true),
('Sample: Robotics Design Competition','competition','{ece,eee,mechanical}','Chennai','Tamil Nadu', CURRENT_DATE + 20,'https://example.com/robotics','Sample listing — build and race a line-following robot.', true),
('Sample: Graduate Site Engineer','job','{civil}','Hyderabad','Telangana', CURRENT_DATE + 30,'https://example.com/site-engineer','Sample listing — entry-level site engineer role.', true),
('Sample: Women in Engineering Scholarship','scholarship','{cse,ece,eee,mechanical,civil,it,other}',NULL,'Telangana', CURRENT_DATE + 3,'https://example.com/scholarship','Sample listing — merit scholarship for engineering students.', true);