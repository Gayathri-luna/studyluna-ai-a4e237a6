import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, X, Sparkles, BookOpen, BrainCircuit, Compass, BriefcaseBusiness, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlobalSearch } from "@/components/GlobalSearch";
import { LunaLogo } from "@/components/LunaLogo";
import { useAuth } from "@/lib/auth";
import { NotificationBell } from "@/components/NotificationBell";

const NAV_GROUPS = [
  {
    title: "Study",
    description: "Learn and practise",
    icon: BookOpen,
    links: [
      { to: "/hub", label: "Learning Hub", search: { tab: "learning" } },
      { to: "/subjects", label: "Subjects" },
      { to: "/exams", label: "Exam preparation" },
      { to: "/roadmaps", label: "Learning roadmaps" },
      { to: "/skills", label: "Build skills" },
    ],
  },
  {
    title: "AI workspace",
    description: "Create and get help",
    icon: BrainCircuit,
    links: [
      { to: "/luna-ai", label: "LunaAI Tutor" },
      { to: "/ai-tools", label: "AI study tools" },
      { to: "/saved-study", label: "Saved study outputs" },
      { to: "/projects", label: "Student projects" },
    ],
  },
  {
    title: "Explore",
    description: "Discover opportunities",
    icon: Compass,
    links: [
      { to: "/smart-feed", label: "Smart Feed" },
      { to: "/resources", label: "Study resources" },
      { to: "/interests", label: "Interests" },
      { to: "/community", label: "Community" },
      { to: "/podcasts", label: "Podcasts" },
    ],
  },
  {
    title: "Your journey",
    description: "Plan and track progress",
    icon: BriefcaseBusiness,
    links: [
      { to: "/my-plan", label: "My learning plan" },
      { to: "/progress", label: "Progress" },
      { to: "/career-hub", label: "Career hub", search: { kind: "all" } },
      { to: "/government-jobs", label: "Government jobs" },
      { to: "/industry-news", label: "Career updates" },
    ],
  },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { user } = useAuth();
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur-2xl">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-3 px-3 sm:px-6">
        <div className="relative" ref={menuRef}>
          <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="student-navigation" className="rounded-xl text-slate-300 hover:bg-white/10 hover:text-white">
            {open ? <X /> : <Menu />}
          </Button>
          {open && (
            <nav id="student-navigation" aria-label="Student navigation" className="student-nav-panel absolute left-0 top-full mt-4 w-[min(48rem,calc(100vw-1.5rem))] rounded-2xl border border-violet-300/20 bg-slate-950/95 p-4 shadow-2xl shadow-violet-950/40 backdrop-blur-2xl sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <p className="font-semibold text-white">Explore StudyLuna</p>
                  <p className="text-xs text-slate-400">Everything you need, in clear sections.</p>
                </div>
                <Link to="/settings" onClick={() => setOpen(false)} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white">
                  <Settings2 className="size-4" /> Settings
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {NAV_GROUPS.map((group) => {
                  const Icon = group.icon;
                  return (
                    <section key={group.title} className="rounded-xl border border-white/[.07] bg-white/[.025] p-3">
                      <div className="mb-2 flex items-center gap-2">
                        <span className="flex size-8 items-center justify-center rounded-lg bg-violet-400/10 text-violet-200"><Icon className="size-4" /></span>
                        <div>
                          <h2 className="text-sm font-semibold text-white">{group.title}</h2>
                          <p className="text-[11px] text-slate-400">{group.description}</p>
                        </div>
                      </div>
                      <div className="grid gap-1">
                        {group.links.map((item) => (
                          <Link key={item.to} to={item.to} search={"search" in item ? item.search : {}} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-violet-400/10 hover:text-white">
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </nav>
          )}
        </div>

        <Link to="/" aria-label="StudyLuna.ai home" className="group flex min-w-0 items-center gap-2.5">
          <span className="luna-logo-reveal relative"><span aria-hidden className="absolute -inset-1 rounded-full bg-violet-400/20 blur-md transition-opacity group-hover:opacity-100" /><LunaLogo size={34} className="relative" /></span>
          <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-white sm:text-lg">StudyLuna<span className="text-violet-300">.ai</span></span>
        </Link>

        <nav aria-label="Quick links" className="ml-5 hidden items-center gap-1 lg:flex">
          <Link to="/dashboard" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white">Dashboard</Link>
          <Link to="/luna-ai" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white">AI Tutor</Link>
          <Link to="/hub" search={{ tab: "learning" }} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white">Learning Hub</Link>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <NotificationBell />
          <Button variant="ghost" size="icon" aria-label="Search" title="Search" onClick={() => setSearchOpen(true)} className="rounded-xl text-slate-300 hover:bg-white/10 hover:text-white"><Search /></Button>
          <Button asChild variant="outline" className="hidden rounded-full border-violet-300/25 bg-white/[.04] text-slate-100 hover:bg-violet-400/10 sm:inline-flex"><Link to={user ? "/settings" : "/auth"} search={{}}>{user ? "Account" : "Sign in"}</Link></Button>
          <Button asChild size="sm" className="rounded-full bg-gradient-to-r from-violet-500 to-blue-500 px-4 text-white shadow-lg shadow-violet-950/30 hover:brightness-110"><Link to="/dashboard"><Sparkles className="mr-1.5 size-3.5" />My space</Link></Button>
        </div>
      </div>
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
