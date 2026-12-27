import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Bot,
  BriefcaseBusiness,
  ChevronRight,
  CircuitBoard,
  Code2,
  Lightbulb,
  Rocket,
  Target,
  Sparkles,
} from "lucide-react";
import { HomeAiSearch } from "@/components/HomeAiSearch";
import { Button } from "@/components/ui/button";
import { AnimatedSection, Reveal, Stagger } from "@/components/motion";

const DESCRIPTION =
  "Discover powerful AI tools, learn smarter, explore new skills and achieve more. Your complete student companion, all in one place.";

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

const BRANCHES = [
  "CSE", "ECE", "EEE", "Mechanical", "Civil", "Aerospace", "AI / ML",
  "Data Science", "Cybersecurity", "Robotics", "IoT", "VLSI",
  "Embedded Systems", "Semiconductor", "Web Development",
] as const;

const PROJECT_IDEAS = [
  { title: "Smart Dustbin", tags: ["IoT", "Embedded"] },
  { title: "Solar Charger", tags: ["EEE", "Sustainability"] },
  { title: "Hostel App", tags: ["Web", "Mobile"] },
] as const;

const CAREERS = [
  { title: "AI Engineer", tags: ["AI / ML", "Python"] },
  { title: "Embedded Engineer", tags: ["Embedded C", "IoT"] },
  { title: "Data Scientist", tags: ["Python", "Statistics"] },
  { title: "Cybersecurity Engineer", tags: ["Networks", "Security"] },
  { title: "Robotics Engineer", tags: ["ROS", "Automation"] },
  { title: "Web Developer", tags: ["React", "Node.js"] },
] as const;

const LOOP_STEPS = [
  { icon: BookOpen, title: "Learn", to: "/subjects" },
  { icon: Target, title: "Practice", to: "/exams" },
  { icon: CircuitBoard, title: "Build", to: "/projects" },
  { icon: Rocket, title: "Grow", to: "/skills" },
] as const;

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-bold uppercase text-primary">{eyebrow}</p><h2 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">{title}</h2></div>;
}

function HomePage() {
  return (
    <div className="home-content overflow-hidden">
      <AnimatedSection className="relative flex min-h-[88svh] items-center border-b border-border/50 pt-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,theme(colors.primary/12),transparent_58%)]" aria-hidden="true" />
        <Reveal className="relative mx-auto flex w-full max-w-7xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary">
            <Sparkles className="size-4" /> Your all-in-one student companion
          </span>
          <h1 className="mt-7 max-w-5xl text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-6xl lg:text-7xl">Everything You Need to Learn, Create &amp; Grow.</h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">Discover powerful AI tools, learn smarter, explore new skills and achieve more. Your complete student companion, all in one place.</p>
          <HomeAiSearch />
          <div className="mt-8 flex w-full max-w-md flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 flex-1"><Link to="/ai-tools">Explore AI Tools <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline" className="h-12 flex-1 bg-background/60 backdrop-blur"><Link to="/hub" search={{ tab: "learning" }}>Start Learning</Link></Button>
          </div>
          <p className="mt-5 text-xs text-muted-foreground">Free-first learning tools · Clear usage limits · Built for every learner</p>
        </Reveal>
      </AnimatedSection>
      <AnimatedSection className="border-b border-border/50 px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
            <div><p className="text-xs font-bold uppercase tracking-wider text-primary">Explore the toolkit</p><h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">A smarter starting point for every student</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">From study support and writing to research, coding and career preparation.</p></div>
            <Button asChild variant="outline"><Link to="/ai-tools">Browse all AI tools <ArrowRight /></Link></Button>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Study & Learning", detail: "Understand topics, summarise notes and practise.", icon: BookOpen },
              { title: "Writing & Documents", detail: "Organise ideas and improve your writing.", icon: Lightbulb },
              { title: "Research & Discovery", detail: "Explore topics and structure research.", icon: Sparkles },
              { title: "Coding & Technical", detail: "Learn programming and solve technical doubts.", icon: Code2 },
              { title: "Creativity & Presentations", detail: "Plan slides, diagrams and new ideas.", icon: Bot },
              { title: "Career & Productivity", detail: "Prepare for interviews and plan your goals.", icon: BriefcaseBusiness },
            ].map(({ title, detail, icon: Icon }) => <Link key={title} to="/ai-tools" className="group flex items-start gap-4 rounded-xl border border-border bg-card/70 p-5 transition-colors hover:border-primary/50 hover:bg-accent/50"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></span><span><span className="block font-semibold text-foreground">{title}</span><span className="mt-1 block text-sm leading-5 text-muted-foreground">{detail}</span></span></Link>)}
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="border-b border-border/50 px-4 py-24 sm:px-6 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="StudyLuna.ai tutor" title="Ask. Learn. Understand." />
          <Reveal className="space-card mx-auto mt-12 max-w-4xl rounded-lg p-4 sm:p-7">
            <div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary"><Bot className="h-5 w-5" /></span><div><p className="text-xs font-semibold text-muted-foreground">YOU ASKED</p><p className="mt-1 font-semibold text-foreground">Explain transistor working in simple words.</p></div></div>
            <div className="mt-6 border-l-2 border-primary/50 pl-4 sm:pl-6"><p className="font-semibold text-foreground">Think of a transistor as a tiny electronic switch.</p><p className="mt-3 leading-7 text-muted-foreground">A small signal at one terminal controls a larger flow of current through the other two. That simple idea powers amplifiers, processors, and nearly every modern electronic device.</p></div>
            <div className="mt-4 flex flex-wrap items-center gap-5 pl-4 text-sm font-semibold sm:pl-6">
              <a href="https://www.youtube.com/results?search_query=transistor+working+explained" target="_blank" rel="noreferrer" className="text-primary underline-offset-4 transition-colors hover:text-foreground hover:underline">▶ Watch video</a>
              <Link to="/luna-ai" search={{ q: "Explain transistor working in more detail" }} className="text-primary underline-offset-4 transition-colors hover:text-foreground hover:underline">📖 Read more</Link>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              {['Explain', 'Example', 'Diagram', 'Practice'].map((action) => <Button key={action} variant="outline" size="sm" asChild><Link to="/luna-ai" search={{ q: `${action}: Explain transistor working` }}>{action}</Link></Button>)}
            </div>
          </Reveal>
        </div>
      </AnimatedSection>

      <AnimatedSection className="border-b border-border/50 px-4 py-24 sm:px-6 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="The learning loop" title="Learn → Practice → Build → Grow" />
          <Stagger className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4">
            {LOOP_STEPS.map(({ icon: Icon, title, to }, index) => <Reveal key={title} className="space-card relative rounded-lg"><Link to={to} className="flex flex-col items-center rounded-lg p-10 text-center focus-visible:outline-2 focus-visible:outline-ring"><span className="flex h-20 w-20 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-10 w-10" /></span><h3 className="mt-6 text-3xl font-bold text-foreground">{title}</h3></Link>{index < 3 && <ChevronRight className="absolute -right-5 top-1/2 z-10 hidden text-primary md:block" />}</Reveal>)}
          </Stagger>
        </div>
      </AnimatedSection>

      <AnimatedSection className="border-b border-border/50 px-4 py-24 sm:px-6 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="Explore your direction" title="Your branch. Your skills. Your path." />
          <div className="mt-12 flex flex-wrap justify-center gap-2">{BRANCHES.map((branch) => <Link key={branch} to="/roadmaps" className="rounded-md border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:bg-accent">{branch}</Link>)}</div>
          <div className="mt-10 text-center"><Button asChild variant="outline"><Link to="/skills">Explore skills <ArrowRight /></Link></Button></div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="border-b border-border/50 px-4 py-24 sm:px-6 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="Project ideas" title="Don’t just learn it. Build it." />
          <Stagger className="mt-14 grid gap-4 md:grid-cols-3">{PROJECT_IDEAS.map((project) => <Reveal key={project.title} className="space-card rounded-lg"><Link to="/projects" className="flex flex-col items-center rounded-lg p-8 text-center focus-visible:outline-2 focus-visible:outline-ring"><span className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary"><Lightbulb className="h-7 w-7" /></span><h3 className="mt-5 text-xl font-bold text-foreground">{project.title}</h3><div className="mt-4 flex flex-wrap justify-center gap-2">{project.tags.map((tag) => <span key={tag} className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground">{tag}</span>)}</div></Link></Reveal>)}</Stagger>
          <div className="mt-10 text-center"><Button asChild><Link to="/projects">Explore Projects <ArrowRight /></Link></Button></div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="border-b border-border/50 px-4 py-24 sm:px-6 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="Career discovery" title="Not sure what’s next? Start here." />
          <Stagger className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{CAREERS.map((career) => <Reveal key={career.title} className="space-card rounded-lg"><Link to="/career-hub" search={{ kind: "all" }} className="flex flex-col items-center rounded-lg p-8 text-center focus-visible:outline-2 focus-visible:outline-ring"><span className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary"><Code2 className="h-7 w-7" /></span><h3 className="mt-5 text-lg font-bold text-foreground">{career.title}</h3><div className="mt-4 flex flex-wrap justify-center gap-2">{career.tags.map((tag) => <span key={tag} className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground">{tag}</span>)}</div></Link></Reveal>)}</Stagger>
          <div className="mt-10 text-center"><Button asChild><Link to="/career-hub" search={{ kind: "all" }}>Explore Career Paths <BriefcaseBusiness /></Link></Button></div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="px-4 py-28 text-center sm:px-6 sm:py-36">
        <div className="mx-auto max-w-3xl"><h2 className="text-4xl font-bold text-foreground sm:text-5xl">Your learning journey starts here.</h2><Button asChild size="lg" className="mt-10 h-12"><Link to="/luna-ai">Start Learning <ArrowRight /></Link></Button></div>
      </AnimatedSection>

      <footer className="border-t border-border/50 px-4 py-10 sm:px-6"><div className="mx-auto flex justify-center gap-6 text-sm"><Link to="/privacy-policy" className="text-muted-foreground transition-colors hover:text-foreground">Privacy</Link><Link to="/terms-of-service" className="text-muted-foreground transition-colors hover:text-foreground">Terms</Link><Link to="/contact" className="text-muted-foreground transition-colors hover:text-foreground">Contact</Link></div></footer>
    </div>
  );
}
