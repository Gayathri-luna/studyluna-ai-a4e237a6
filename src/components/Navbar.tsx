import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlobalSearch } from "@/components/GlobalSearch";
import { LunaLogo } from "@/components/LunaLogo";
import { useAuth } from "@/lib/auth";
import { NotificationBell } from "@/components/NotificationBell";

const NAV_LINKS = [
  { to: "/", label: "Home" }, { to: "/smart-feed", label: "Smart Feed" },
  { to: "/luna-ai", label: "AI Tutor" }, { to: "/ai-tools", label: "AI Tools" },
  { to: "/saved-study", label: "Saved Study Outputs" },
  { to: "/luna-pro", label: "Pro" }, { to: "/roadmaps", label: "Roadmaps" },
  { to: "/skills", label: "Skills" }, { to: "/exams", label: "Exams" },
  { to: "/subjects", label: "Subjects" }, { to: "/resources", label: "Resources" },
  { to: "/interests", label: "Interests" }, { to: "/health", label: "Health" },
  { to: "/hub", label: "Student Hub", search: { tab: "learning" } },
  { to: "/projects", label: "Projects" }, { to: "/platform", label: "Platform" },
  { to: "/career-hub", label: "Career Hub", search: { kind: "all" } },
  { to: "/government-jobs", label: "Govt Jobs" }, { to: "/industry-news", label: "Career Updates" },
  { to: "/community", label: "Community" }, { to: "/progress", label: "Progress" },
  { to: "/my-plan", label: "My Plan" }, { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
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
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur-2xl">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-3 px-3 sm:px-6">
        <div className="relative" ref={menuRef}>
          <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="all-pages-menu" className="rounded-xl text-slate-300 hover:bg-white/10 hover:text-white">{open ? <X /> : <Menu />}</Button>
          {open && <nav id="all-pages-menu" aria-label="All pages" className="absolute left-0 top-full mt-4 grid max-h-[calc(100svh-8rem)] w-[min(25rem,calc(100vw-1.5rem))] grid-cols-2 gap-1 overflow-y-auto rounded-2xl border border-violet-300/20 bg-slate-950/95 p-3 shadow-2xl shadow-violet-950/40 backdrop-blur-2xl">
            {NAV_LINKS.map((item) => <Link key={item.to} to={item.to} search={"search" in item ? item.search : {}} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-sm font-medium text-slate-300 transition-colors hover:bg-violet-400/10 hover:text-white">{item.label}</Link>)}
            <Link to="/settings" className="rounded-xl px-3 py-3 text-sm font-medium text-slate-300 hover:bg-violet-400/10 hover:text-white" onClick={() => setOpen(false)}>Settings</Link>
          </nav>}
        </div>
        <Link to="/" aria-label="StudyLuna.ai home" className="group flex min-w-0 items-center gap-2.5">
          <span className="luna-logo-reveal relative"><span aria-hidden className="absolute -inset-1 rounded-full bg-violet-400/20 blur-md transition-opacity group-hover:opacity-100" /><LunaLogo size={34} className="relative" /></span>
          <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-white sm:text-lg">StudyLuna<span className="text-violet-300">.ai</span></span>
        </Link>
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <NotificationBell />
          <Button variant="ghost" size="icon" aria-label="Search" title="Search" onClick={() => setSearchOpen(true)} className="rounded-xl text-slate-300 hover:bg-white/10 hover:text-white"><Search /></Button>
          <Button asChild variant="outline" className="hidden rounded-full border-violet-300/25 bg-white/[.04] text-slate-100 hover:bg-violet-400/10 sm:inline-flex"><Link to={user ? "/settings" : "/auth"} search={{}}>{user ? "Account" : "Sign in"}</Link></Button>
          <Button asChild size="sm" className="rounded-full bg-gradient-to-r from-violet-500 to-blue-500 px-4 text-white shadow-lg shadow-violet-950/30 hover:brightness-110"><Link to="/ai-tools"><Sparkles className="mr-1.5 size-3.5" />Explore</Link></Button>
        </div>
      </div>
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
