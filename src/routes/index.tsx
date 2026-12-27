import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight, Atom, BookOpen, Bot, BrainCircuit, BriefcaseBusiness,
  Code2, Compass, GraduationCap, Layers3, Lightbulb, Rocket, Sparkles,
  Target, WandSparkles, Zap,
} from "lucide-react";
import { HomeAiSearch } from "@/components/HomeAiSearch";
import { Button } from "@/components/ui/button";
import { AnimatedSection, Reveal, Stagger, LunaGlow, Particles } from "@/components/motion";

const DESCRIPTION = "Enter your learning universe. Explore AI study tools, build skills, create projects and shape your future with StudyLuna AI.";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StudyLuna AI — Your Learning Universe" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "StudyLuna AI — Your Learning Universe" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://studyluna-ai.lovable.app/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "StudyLuna AI — Your Learning Universe" },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: "https://studyluna-ai.lovable.app/" }],
  }),
  component: HomePage,
});

const WORLDS = [
  { title: "Study smarter", detail: "Understand topics, build revision kits and practise with purpose.", icon: BookOpen, tag: "LEARN", to: "/ai-tools", tone: "from-violet-500/20 to-indigo-500/5" },
  { title: "Create anything", detail: "Shape writing, presentations, mind maps and new ideas.", icon: WandSparkles, tag: "CREATE", to: "/ai-tools", tone: "from-fuchsia-500/20 to-violet-500/5" },
  { title: "Explore technology", detail: "Learn coding, engineering concepts and research skills.", icon: Atom, tag: "DISCOVER", to: "/ai-tools", tone: "from-sky-500/20 to-cyan-500/5" },
  { title: "Build your future", detail: "Explore projects, skills, career paths and opportunities.", icon: Rocket, tag: "GROW", to: "/career-hub", tone: "from-blue-500/20 to-indigo-500/5" },
] as const;

const QUICK_LINKS = [
  { label: "AI Tools", detail: "44+ guided tools", to: "/ai-tools", icon: Sparkles },
  { label: "Learning Hub", detail: "Your study space", to: "/hub", icon: GraduationCap },
  { label: "Projects", detail: "Learn by building", to: "/projects", icon: Layers3 },
  { label: "Career paths", detail: "Plan what’s next", to: "/career-hub", icon: Compass },
] as const;

function HomePage() {
  return (
    <div className="home-content relative isolate overflow-hidden">
      <AnimatedSection className="relative flex min-h-[min(790px,calc(100svh-5rem))] items-center px-4 pb-14 pt-10 sm:px-6 lg:px-8">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 -z-20 opacity-70" />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_50%_35%,rgba(104,68,190,0.18),transparent_55%)]" />
        <LunaGlow className="pointer-events-none absolute left-[58%] top-[12%] -z-10 h-[24rem] w-[24rem] rounded-full bg-violet-500/20 blur-[110px]" />
        <Particles count={22} className="opacity-60" />
        <div className="pointer-events-none absolute right-[7%] top-[16%] hidden h-44 w-44 rounded-full border border-violet-300/15 animate-float lg:block">
          <div className="hero-orb absolute inset-5 rounded-full bg-gradient-to-br from-violet-300/80 via-indigo-500/50 to-sky-500/40" />
          <div className="absolute -right-5 top-1/3 h-5 w-5 rounded-full bg-sky-300 shadow-[0_0_30px_rgba(96,190,255,.9)]" />
        </div>
        <div className="pointer-events-none absolute bottom-[12%] left-[5%] hidden h-20 w-20 rounded-full border border-sky-300/20 animate-float lg:block" style={{ animationDelay: "-2.5s" }}>
          <div className="hero-orb absolute inset-2 rounded-full bg-gradient-to-br from-sky-200/70 to-indigo-600/60" />
        </div>
        <Reveal className="relative mx-auto w-full max-w-6xl text-center">
          <div className="hero-kicker mx-auto inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-bold tracking-[.16em]">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-sky-300 opacity-60" /><span className="relative inline-flex size-2 rounded-full bg-sky-300" /></span>
            THE FUTURE OF LEARNING IS HERE
          </div>
          <h1 className="mx-auto mt-8 text-balance font-extrabold text-foreground">
            Your mind is the <span className="text-gradient-animated">universe.</span><br />
            <span className="text-gradient-animated">Explore</span> what’s possible.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            One intelligent space to learn deeply, create boldly, master new skills and turn curiosity into momentum.
          </p>
          <div className="mx-auto mt-8 max-w-2xl"><HomeAiSearch /></div>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="hero-button h-12 rounded-full px-7 font-semibold">
              <Link to="/ai-tools">Explore AI universe <Sparkles className="ml-2 size-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-violet-300/25 bg-white/[.04] px-7 text-foreground backdrop-blur-xl hover:bg-white/[.09]">
              <Link to="/hub" search={{ tab: "learning" }}>Enter Learning Hub <ArrowRight className="ml-2 size-4" /></Link>
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2"><Zap className="size-3.5 text-violet-300" /> Student-first AI</span>
            <span className="inline-flex items-center gap-2"><Target className="size-3.5 text-sky-300" /> Learn at your pace</span>
            <span className="inline-flex items-center gap-2"><Bot className="size-3.5 text-fuchsia-300" /> One connected ecosystem</span>
          </div>
        </Reveal>
        <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/2 h-px w-[min(80%,900px)] -translate-x-1/2 bg-gradient-to-r from-transparent via-violet-400/40 to-transparent" />
      </AnimatedSection>

      <AnimatedSection className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-xs font-bold tracking-[.18em] text-violet-300">CHOOSE YOUR ORBIT</p><h2 className="mt-2 text-3xl font-bold text-foreground">A universe of ways to grow.</h2></div>
            <Link to="/ai-tools" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-sky-200">Explore all tools <ArrowRight className="size-4" /></Link>
          </div>
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WORLDS.map(({ title, detail, icon: Icon, tag, to, tone }, index) => (
              <Reveal key={title}>
                <Link to={to} className="cosmic-card group relative flex h-full min-h-56 flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[.07] to-white/[.025] p-5 backdrop-blur-xl focus-visible:outline-2 focus-visible:outline-sky-300">
                  <div aria-hidden className={`pointer-events-none absolute -right-10 -top-12 size-36 rounded-full bg-gradient-to-br ${tone} blur-2xl transition-transform duration-500 group-hover:scale-150`} />
                  <div className="relative flex items-center justify-between"><span className="text-[10px] font-bold tracking-[.18em] text-violet-200/80">{tag}</span><span className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/[.06] text-violet-200"><Icon className="size-5" /></span></div>
                  <h3 className="relative mt-8 text-xl font-bold text-foreground">{title}</h3>
                  <p className="relative mt-2 flex-1 text-sm leading-6 text-muted-foreground">{detail}</p>
                  <span className="relative mt-5 inline-flex items-center gap-2 text-xs font-semibold text-sky-200">Explore <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" /></span>
                  <span aria-hidden className="absolute bottom-0 left-5 right-5 h-px bg-gradient-to-r from-transparent via-violet-300/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              </Reveal>
            ))}
          </Stagger>
        </div>
      </AnimatedSection>

      <AnimatedSection className="px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <div className="cosmic-panel mx-auto max-w-6xl overflow-hidden rounded-3xl p-6 sm:p-9">
          <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <p className="text-xs font-bold tracking-[.18em] text-sky-300">YOUR NEXT STEP STARTS HERE</p>
              <h2 className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">Everything connected. One learning journey.</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">Move from curiosity to understanding, from practice to projects, and from skills to opportunities—without losing your place.</p>
            </div>
            <Button asChild size="lg" className="hero-button h-12 rounded-full px-7"><Link to="/luna-ai">Meet LunaAI <ArrowRight className="ml-2 size-4" /></Link></Button>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
            {QUICK_LINKS.map(({ label, detail, to, icon: Icon }) => <Link key={label} to={to} className="group rounded-xl p-3 transition-colors hover:bg-white/[.05] focus-visible:outline-2 focus-visible:outline-sky-300"><Icon className="size-5 text-violet-300 transition-transform group-hover:-translate-y-1" /><span className="mt-3 block text-sm font-semibold text-foreground">{label}</span><span className="mt-1 block text-xs text-muted-foreground">{detail}</span></Link>)}
          </div>
        </div>
      </AnimatedSection>

      <footer className="border-t border-white/10 px-4 py-7 sm:px-6"><div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-6 gap-y-3 text-xs text-muted-foreground"><Link to="/privacy-policy" className="hover:text-foreground">Privacy</Link><Link to="/terms-of-service" className="hover:text-foreground">Terms</Link><Link to="/contact" className="hover:text-foreground">Contact</Link><span>© {new Date().getFullYear()} StudyLuna AI</span></div></footer>
    </div>
  );
}
