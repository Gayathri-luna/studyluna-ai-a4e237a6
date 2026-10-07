import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Bot,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronRight,
  CircuitBoard,
  Code2,
  GraduationCap,
  Lightbulb,
  Menu,
  Rocket,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LunaLogo } from "@/components/LunaLogo";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AnimatedSection, Reveal, Stagger } from "@/components/motion";

const DESCRIPTION =
  "StudyLuna AI is one student-first platform for learning, exam preparation, projects, skills, and career exploration.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Your Learning Universe | StudyLuna AI" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Your Learning Universe | StudyLuna AI" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://studyluna-ai.lovable.app/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Your Learning Universe | StudyLuna AI" },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: "https://studyluna-ai.lovable.app/" }],
  }),
  component: HomePage,
});

const NAV_ITEMS = [
  { label: "Home", to: "/" },
  { label: "AI Learning", to: "/luna-ai" },
  { label: "Courses", to: "/subjects" },
  { label: "Projects", to: "/projects" },
  { label: "Careers", to: "/career-hub" },
] as const;

const BRANCHES = [
  "CSE", "ECE", "EEE", "Mechanical", "Civil", "Aerospace", "AI / ML",
  "Data Science", "Cybersecurity", "Robotics", "IoT", "VLSI",
  "Embedded Systems", "Semiconductor", "Web Development",
] as const;

const PROJECT_IDEAS = [
  { title: "Smart Dustbin", area: "IoT · Embedded", text: "Build a sensor-led waste bin that monitors fill level and supports cleaner campuses." },
  { title: "Solar Charger", area: "EEE · Sustainability", text: "Explore solar energy conversion through a practical portable charging system." },
  { title: "Hostel App", area: "Web · Mobile", text: "Design a simple student tool for requests, notices, and everyday hostel coordination." },
] as const;

const CAREERS = ["AI Engineer", "Embedded Engineer", "Data Scientist", "Cybersecurity Engineer", "Robotics Engineer", "Web Developer"] as const;

const THOUGHTS = [
  "Learn one idea well today. It can unlock ten more tomorrow.",
  "Small, focused practice builds lasting skill.",
  "Ask clearly. Understand deeply. Build confidently.",
  "Your next project begins with one useful question.",
] as const;

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning, learner";
  if (hour < 17) return "Good afternoon, learner";
  if (hour < 21) return "Good evening, learner";
  return "Good night, learner";
}

function DailyGreeting() {
  const [copy, setCopy] = useState<{ greeting: string; thought: string }>({ greeting: "Welcome, learner", thought: THOUGHTS[0] });
  useEffect(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const day = Math.floor((now.getTime() - start.getTime()) / 86_400_000);
    setCopy({ greeting: greetingForHour(now.getHours()), thought: THOUGHTS[day % THOUGHTS.length] ?? "Keep learning, one idea at a time." });
  }, []);
  return (
    <p className="text-sm text-muted-foreground">
      <span className="font-semibold text-foreground">{copy.greeting}</span>
      <span className="mx-2 text-primary">·</span>
      {copy.thought}
    </p>
  );
}

function HomeNav() {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
    };
  }, [open]);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <div ref={menuRef} className="relative shrink-0">
          <Button type="button" size="icon" variant="ghost" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="homepage-menu">
            <motion.span animate={{ rotate: open ? 90 : 0 }} transition={{ duration: reduced ? 0 : 0.2 }}>
              {open ? <X /> : <Menu />}
            </motion.span>
          </Button>
          <AnimatePresence>
            {open && (
              <motion.nav id="homepage-menu" initial={reduced ? false : { opacity: 0, x: -16, y: -6 }} animate={{ opacity: 1, x: 0, y: 0 }} exit={{ opacity: 0, x: -16, y: -6 }} transition={{ duration: reduced ? 0 : 0.22 }} className="absolute left-0 top-full mt-3 max-h-[calc(100svh-5rem)] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto rounded-lg border border-border bg-popover p-3 shadow-xl" aria-label="Homepage menu">
                {NAV_ITEMS.map((item) => <Link key={item.label} to={item.to} onClick={() => setOpen(false)} className="group flex items-center justify-between rounded-md px-3 py-3 text-sm font-medium text-popover-foreground transition-colors hover:bg-accent focus-visible:bg-accent"><span>{item.label}</span><ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" /></Link>)}
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3">
                  <Button asChild variant="outline"><Link to="/auth" search={{}} onClick={() => setOpen(false)}>Sign In</Link></Button>
                  <Button asChild><Link to="/roadmaps" onClick={() => setOpen(false)}>Get Started</Link></Button>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
        <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label="StudyLuna AI home" onClick={() => setOpen(false)}>
          <LunaLogo size={36} />
          <span className="text-base font-bold text-foreground">StudyLuna AI</span>
        </Link>
        <nav className="ml-auto hidden items-center gap-5 lg:flex" aria-label="Homepage navigation">
          {NAV_ITEMS.map((item) => <Link key={item.label} to={item.to} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">{item.label}</Link>)}
        </nav>
        <div className="ml-auto hidden items-center gap-2 lg:ml-3 lg:flex">
          <Button asChild variant="ghost"><Link to="/auth" search={{}}>Sign In</Link></Button>
          <Button asChild><Link to="/roadmaps">Get Started</Link></Button>
        </div>
      </div>
    </header>
  );
}

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-bold uppercase text-primary">{eyebrow}</p><h2 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>{text && <p className="mt-4 leading-7 text-muted-foreground">{text}</p>}</div>;
}

function HomePage() {
  return (
    <div className="overflow-hidden bg-background/25">
      <HomeNav />
      <AnimatedSection className="relative flex min-h-[92svh] items-center border-b border-border/50 pt-20">
        <Reveal className="mx-auto flex w-full max-w-7xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-20">
          <DailyGreeting />
          <p className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary"><Sparkles className="h-4 w-4" /> Created by students, for students</p>
          <h1 className="mt-5 max-w-5xl text-5xl font-extrabold leading-[1.05] text-foreground sm:text-7xl lg:text-8xl">Your Learning Universe.</h1>
          <p className="mt-6 text-xl font-bold text-primary sm:text-2xl">Learn smarter. Prepare better. Build your future.</p>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">AI-powered learning, exam preparation, projects, skills, and career exploration—together in one student-first platform.</p>
          <p className="mt-3 text-sm font-semibold text-primary">Ask anything. No personal details needed.</p>
          <div className="mt-8 flex w-full max-w-md flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 flex-1"><Link to="/luna-ai">Start Learning <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline" className="h-12 flex-1 bg-background/60 backdrop-blur"><Link to="/platform">Explore StudyLuna</Link></Button>
          </div>
          <p className="mt-8 text-xs text-muted-foreground">AI can make mistakes. Verify important information.</p>
        </Reveal>
      </AnimatedSection>

      <AnimatedSection className="border-b border-border/50 bg-background/80 px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="StudyLuna.ai tutor" title="Ask. Learn. Understand." text="Not another generic chatbot. A learning companion that helps you move from confusion to confidence." />
          <Reveal className="mx-auto mt-12 max-w-4xl rounded-lg border border-border bg-card p-4 shadow-lg sm:p-7">
            <div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary"><Bot className="h-5 w-5" /></span><div><p className="text-xs font-semibold text-muted-foreground">YOU ASKED</p><p className="mt-1 font-semibold text-foreground">Explain transistor working in simple words.</p></div></div>
            <div className="mt-6 border-l-2 border-primary/50 pl-4 sm:pl-6"><p className="font-semibold text-foreground">Think of a transistor as a tiny electronic switch.</p><p className="mt-3 leading-7 text-muted-foreground">A small signal at one terminal controls a larger flow of current through the other two. That simple idea powers amplifiers, processors, and nearly every modern electronic device.</p></div>
            <div className="mt-4 flex flex-wrap items-center gap-5 pl-4 text-sm font-semibold sm:pl-6">
              <a href="https://www.youtube.com/results?search_query=transistor+working+explained" target="_blank" rel="noreferrer" className="text-primary underline-offset-4 transition-colors hover:text-foreground hover:underline">▶ Watch video</a>
              <Link to="/luna-ai" search={{ q: "Explain transistor working in more detail" }} className="text-primary underline-offset-4 transition-colors hover:text-foreground hover:underline">📖 Read more</Link>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              {['Simple Explanation', 'Example', 'Diagram', 'Practice'].map((action) => <Button key={action} variant="outline" size="sm" asChild><Link to="/luna-ai" search={{ q: `${action}: Explain transistor working` }}>{action}</Link></Button>)}
            </div>
          </Reveal>
        </div>
      </AnimatedSection>

      <AnimatedSection className="border-b border-border/50 px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="The learning loop" title="Learn → Practice → Build → Grow" text="Knowledge becomes powerful when you use it. StudyLuna keeps every stage connected." />
          <Stagger className="mt-12 grid gap-3 md:grid-cols-4">
            {[
              { icon: BookOpen, title: "Learn", to: "/subjects", text: "Understand the idea clearly." },
              { icon: Target, title: "Practice", to: "/exams", text: "Test it with focused questions." },
              { icon: CircuitBoard, title: "Build", to: "/projects", text: "Turn knowledge into a project." },
              { icon: Rocket, title: "Grow", to: "/skills", text: "Connect skills to your future." },
            ].map(({ icon: Icon, title, to, text }, index) => <Reveal key={title} className="relative rounded-lg border border-border bg-card/80 transition-transform duration-200 hover:-translate-y-1 motion-reduce:transform-none"><Link to={to} className="block rounded-lg p-6 focus-visible:outline-2 focus-visible:outline-ring"><span className="flex h-11 w-11 items-center justify-center rounded-md bg-primary/10 text-primary"><Icon /></span><p className="mt-6 text-xs font-bold text-primary">0{index + 1}</p><h3 className="mt-2 text-2xl font-bold text-foreground">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>{index < 3 && <ChevronRight className="absolute -right-5 top-1/2 z-10 hidden text-primary md:block" />}</Link></Reveal>)}
          </Stagger>
        </div>
      </AnimatedSection>

      <AnimatedSection className="border-b border-border/50 bg-background/80 px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="Explore your direction" title="Your branch. Your skills. Your path." text="Start with your course, move across disciplines, or build toward the skill you want next." />
          <div className="mt-10 flex flex-wrap justify-center gap-2">{BRANCHES.map((branch) => <Link key={branch} to="/roadmaps" className="rounded-md border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:bg-accent">{branch}</Link>)}</div>
          <div className="mt-8 text-center"><Button asChild variant="outline"><Link to="/skills">Explore skills <ArrowRight /></Link></Button></div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="border-b border-border/50 px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="Project ideas" title="Don’t just learn it. Build it." text="Choose a practical idea, understand the problem, and develop it step by step." />
          <Stagger className="mt-12 grid gap-4 md:grid-cols-3">{PROJECT_IDEAS.map((project) => <Reveal key={project.title} className="rounded-lg border border-border bg-card/85 transition-transform duration-200 hover:-translate-y-1 motion-reduce:transform-none"><Link to="/projects" className="block rounded-lg p-6 focus-visible:outline-2 focus-visible:outline-ring"><span className="inline-flex items-center gap-2 text-xs font-bold text-primary"><Lightbulb className="h-4 w-4" /> PROJECT IDEA</span><h3 className="mt-5 text-xl font-bold text-foreground">{project.title}</h3><p className="mt-2 text-xs font-semibold text-muted-foreground">{project.area}</p><p className="mt-4 text-sm leading-6 text-muted-foreground">{project.text}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">Explore project <ArrowRight className="h-4 w-4" /></span></Link></Reveal>)}</Stagger>
          <div className="mt-8 text-center"><Button asChild><Link to="/projects">Explore Projects <ArrowRight /></Link></Button></div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="border-b border-border/50 bg-background/80 px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div><p className="text-xs font-bold uppercase text-primary">Career discovery</p><h2 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">Not sure what’s next? Start here.</h2><p className="mt-5 leading-7 text-muted-foreground">See how what you learn today connects to the work you can do tomorrow.</p><p className="mt-6 flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground"><span>Skills</span><ArrowRight className="h-4 w-4 text-primary" /><span>Tools</span><ArrowRight className="h-4 w-4 text-primary" /><span>Projects</span><ArrowRight className="h-4 w-4 text-primary" /><span>Roadmap</span><ArrowRight className="h-4 w-4 text-primary" /><span>Career</span></p><Button asChild className="mt-8"><Link to="/career-hub" search={{ kind: "all" }}>Explore Career Paths <BriefcaseBusiness /></Link></Button></div>
          <div className="grid gap-3 sm:grid-cols-2">{CAREERS.map((career) => <Link key={career} to="/career-hub" search={{ kind: "all" }} className="group flex items-center justify-between rounded-lg border border-border bg-card p-5 font-semibold text-foreground transition-colors hover:border-primary/60"><span className="flex items-center gap-3"><Code2 className="h-5 w-5 text-primary" />{career}</span><ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" /></Link>)}</div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="px-4 py-24 text-center sm:px-6 sm:py-32">
        <div className="mx-auto max-w-3xl"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-primary/10 text-primary"><CheckCircle2 /></span><h2 className="mt-7 text-4xl font-bold text-foreground sm:text-5xl">Your learning journey starts here.</h2><p className="mt-5 text-lg text-muted-foreground">One platform. Endless possibilities.</p><Button asChild size="lg" className="mt-8 h-12"><Link to="/luna-ai">Start Learning with StudyLuna <ArrowRight /></Link></Button></div>
      </AnimatedSection>

      <footer className="border-t border-border/50 bg-background/85 px-4 py-8 sm:px-6"><div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left"><div className="flex items-center gap-2"><LunaLogo size={30} /><span className="font-bold text-foreground">StudyLuna AI</span></div><p className="text-xs text-muted-foreground">Built for learning first—with AI students can use confidently.</p><div className="flex gap-4 text-xs"><Link to="/privacy-policy" className="text-muted-foreground hover:text-foreground">Privacy</Link><Link to="/terms-of-service" className="text-muted-foreground hover:text-foreground">Terms</Link><Link to="/contact" className="text-muted-foreground hover:text-foreground">Contact</Link></div></div></footer>
    </div>
  );
}
