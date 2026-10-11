CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  message text NOT NULL,
  category text NOT NULL CHECK (category IN ('trending','opportunity','exam','news')),
  branches text[] NOT NULL DEFAULT '{}',
  link text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "signed-in users read notifications" ON public.notifications FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);
CREATE POLICY "admins insert notifications" ON public.notifications FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins update notifications" ON public.notifications FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins delete notifications" ON public.notifications FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX notifications_created_idx ON public.notifications (created_at DESC);

CREATE TABLE public.notification_reads (
  user_id uuid NOT NULL,
  notification_id uuid NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
  read_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, notification_id)
);
GRANT SELECT, INSERT ON public.notification_reads TO authenticated;
GRANT ALL ON public.notification_reads TO service_role;
ALTER TABLE public.notification_reads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own reads" ON public.notification_reads FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert own reads" ON public.notification_reads FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.notify_new_opportunity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.approved AND (TG_OP = 'INSERT' OR NOT COALESCE(OLD.approved, false)) THEN
    INSERT INTO public.notifications (title, message, category, branches, link)
    VALUES ('New ' || NEW.type || ': ' || NEW.title,
            'Deadline ' || to_char(NEW.deadline, 'DD Mon YYYY') || COALESCE(' · ' || NEW.state, ''),
            'opportunity', NEW.branches, '/opportunities');
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.notify_new_opportunity() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER opportunities_notify AFTER INSERT OR UPDATE OF approved ON public.opportunities
FOR EACH ROW EXECUTE FUNCTION public.notify_new_opportunity();

INSERT INTO public.notifications (title, message, category, branches, link) VALUES
('Data center roles are trending','Cloud and data center engineering jobs are growing fast. Brush up on Linux and networking.','trending','{cse,it}','/skills'),
('Semiconductor hiring update','Chip design and fab companies are hiring freshers in VLSI and embedded roles.','news','{ece,eee}','/career-hub'),
('GATE preparation reminder','Start a weekly revision plan for core subjects now.','exam','{}','/exams'),
('EV industry is booming','Electric vehicle firms need mechanical and electrical engineers.','trending','{mechanical,eee}','/career-hub'),
('New hackathons this month','Check the latest hackathons and internships for your branch.','opportunity','{}','/opportunities');