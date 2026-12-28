import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight, Atom, BookOpen, Bot, Compass, GraduationCap, Layers3,
  Rocket, Sparkles,
  Target, WandSparkles, Zap,
} from "lucide-react";
import { HomeAiSearch } from "@/components/HomeAiSearch";
import { Button } from "@/components/ui/button";
import { AnimatedSection, Reveal, Stagger } from "@/components/motion";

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
      <AnimatedSection className="relative isolate overflow-hidden px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-20 h-[42rem] bg-[radial-gradient(ellipse_at_48%_12%,rgba(124,92,246,.18),transparent_62%)]" />
        <div aria-hidden className="pointer-events-none absolute -right-32 top-28 -z-10 size-[28rem] rounded-full bg-sky-400/[.08] blur-[110px]" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.02fr_.98fr] lg:gap-14">
          <Reveal className="relative">
            <div className="hero-kicker inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-bold tracking-[.14em]">
              <Sparkles className="size-3.5 text-violet-300" />
              ONE WORKSPACE. MANY WAYS TO GROW.
            </div>
            <h1 className="mt-7 max-w-2xl text-balance text-4xl font-extrabold leading-[1.08] tracking-[-.045em] text-foreground sm:text-5xl lg:text-6xl">
              Think bigger.<br />
              <span className="text-gradient-animated">Learn anything.</span><br />
              Build what’s next.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              A connected space to explore ideas, build real skills, create meaningful work and make progress—wherever you’re starting from.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="hero-button h-12 rounded-full px-7 font-semibold">
                <Link to="/ai-tools">Explore the workspace <ArrowRight className="ml-2 size-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-violet-300/25 bg-white/[.04] px-7 text-foreground backdrop-blur-xl hover:bg-white/[.09]">
                <Link to="/hub" search={{ tab: "learning" }}>Discover learning paths</Link>
              </Button>
            </div>
            <div className="mt-8 max-w-xl"><HomeAiSearch /></div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2"><BookOpen className="size-3.5 text-violet-300" /> Learn</span>
              <span className="inline-flex items-center gap-2"><WandSparkles className="size-3.5 text-fuchsia-300" /> Create</span>
              <span className="inline-flex items-center gap-2"><Rocket className="size-3.5 text-sky-300" /> Grow</span>
            </div>
          </Reveal>

          <Reveal className="relative mx-auto w-full max-w-[34rem]">
            <div aria-hidden className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-violet-500/15 via-transparent to-sky-400/15 blur-2xl" />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#111326]/95 p-4 shadow-[0_30px_100px_rgba(20,12,55,.28)] backdrop-blur-2xl sm:p-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/30 to-sky-400/20 text-violet-200"><Sparkles className="size-4" /></span>
                  <div><p className="text-sm font-semibold text-white">Your workspace</p><p className="text-[11px] text-slate-400">A clear place to move forward</p></div>
                </div>
                <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-200">Ready when you are</span>
              </div>
              <div className="mt-5 rounded-2xl border border-violet-300/15 bg-gradient-to-br from-violet-500/15 via-fuchsia-500/[.06] to-sky-400/10 p-4 sm:p-5">
                <p className="text-[10px] font-bold tracking-[.16em] text-violet-200">START WITH AN IDEA</p>
                <p className="mt-2 text-xl font-bold leading-snug text-white sm:text-2xl">Turn curiosity into something real.</p>
                <p className="mt-2 text-xs leading-5 text-slate-300">Ask, explore, plan or create—your next step starts here.</p>
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-3">
                  <Sparkles className="size-4 shrink-0 text-violet-200" />
                  <span className="text-xs text-slate-400">What would you like to work on?</span>
                  <ArrowRight className="ml-auto size-4 text-slate-300" />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/[.045] p-4">
                  <BookOpen className="size-5 text-violet-200" />
                  <p className="mt-3 text-sm font-semibold text-white">Learn</p>
                  <p className="mt-1 text-[11px] leading-5 text-slate-400">Build understanding and skills.</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[.045] p-4">
                  <WandSparkles className="size-5 text-fuchsia-200" />
                  <p className="mt-3 text-sm font-semibold text-white">Create</p>
                  <p className="mt-1 text-[11px] leading-5 text-slate-400">Shape ideas into useful work.</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[.045] p-4">
                  <Compass className="size-5 text-sky-200" />
                  <p className="mt-3 text-sm font-semibold text-white">Explore</p>
                  <p className="mt-1 text-[11px] leading-5 text-slate-400">Find paths and possibilities.</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[.045] p-4">
                  <Target className="size-5 text-emerald-200" />
                  <p className="mt-3 text-sm font-semibold text-white">Progress</p>
                  <p className="mt-1 text-[11px] leading-5 text-slate-400">Keep your next steps in view.</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-white/[.035] px-4 py-3">
                <span className="text-xs text-slate-300">One connected learning universe</span>
                <span className="flex items-center gap-1 text-[10px] font-semibold text-violet-200"><span className="size-1.5 rounded-full bg-violet-300" /> StudyLuna AI</span>
              </div>
            </div>
          </Reveal>
        </div>
      </AnimatedSection>

      <AnimatedSection className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-xs font-bold tracking-[.18em] text-violet-300">CHOOSE YOUR ORBIT</p><h2 className="mt-2 text-3xl font-bold text-foreground">Explore what you can do.</h2></div>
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
