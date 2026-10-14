ALTER TABLE public.notifications DROP CONSTRAINT IF EXISTS notifications_category_check;
ALTER TABLE public.notifications ADD CONSTRAINT notifications_category_check CHECK (category IN ('trending','opportunity','exam','news','hiring','internship','competition','hackathon','podcast','scholarship','job'));
CREATE OR REPLACE FUNCTION public.notify_new_opportunity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.approved AND (TG_OP = 'INSERT' OR NOT COALESCE(OLD.approved, false)) THEN
    INSERT INTO public.notifications (title, message, category, branches, link)
    VALUES ('New ' || NEW.type || ': ' || NEW.title,
            'Deadline ' || to_char(NEW.deadline, 'DD Mon YYYY') || COALESCE(' · ' || NEW.state, ''),
            CASE WHEN NEW.type IN ('internship','competition','hackathon','scholarship','job') THEN NEW.type ELSE 'opportunity' END,
            NEW.branches, '/opportunities');
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.notify_new_opportunity() FROM PUBLIC, anon, authenticated;