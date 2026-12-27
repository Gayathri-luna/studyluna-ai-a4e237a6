import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlobalSearch } from "@/components/GlobalSearch";
import { LunaLogo } from "@/components/LunaLogo";
import { useAuth } from "@/lib/auth";
import { NotificationBell } from "@/components/NotificationBell";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/smart-feed", label: "Smart Feed" },
  { to: "/luna-ai", label: "AI Tutor" },
  { to: "/ai-tools", label: "AI Tools" },
  { to: "/luna-pro", label: "Pro" },
  { to: "/roadmaps", label: "Roadmaps" },
  { to: "/skills", label: "Skills" },
  { to: "/exams", label: "Exams" },
  { to: "/subjects", label: "Subjects" },
  { to: "/resources", label: "Resources" },
  { to: "/interests", label: "Interests" },
  { to: "/health", label: "Health" },
  { to: "/hub", label: "Student Hub", search: { tab: "learning" } },
  { to: "/projects", label: "Projects" },
  { to: "/platform", label: "Platform" },
  { to: "/career-hub", label: "Career Hub", search: { kind: "all" } },
  { to: "/government-jobs", label: "Govt Jobs" },
  { to: "/industry-news", label: "Career Updates" },
  { to: "/community", label: "Community" },
  { to: "/progress", label: "Progress" },
  { to: "/my-plan", label: "My Plan" },
  { to: "/about", label: "About" },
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
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <div className="mx-auto flex h-20 max-w-6xl items-center gap-2 px-4 sm:gap-4 sm:px-6">
        <div className="relative" ref={menuRef}>
          <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="all-pages-menu">{open ? <X /> : <Menu />}</Button>
          {open && <nav id="all-pages-menu" aria-label="All pages" className="absolute left-0 top-full mt-4 grid max-h-[calc(100svh-12rem)] w-[min(24rem,calc(100vw-2rem))] grid-cols-2 gap-1 overflow-y-auto rounded-2xl border border-border bg-popover p-3 shadow-lg">
            {NAV_LINKS.map((item) => <Link key={item.to} to={item.to} search={"search" in item ? item.search : {}} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium text-foreground hover:bg-accent">{item.label}</Link>)}
            <Link to="/settings" className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-accent" onClick={() => setOpen(false)}>Settings</Link>
          </nav>}
        </div>
        <Link to="/" aria-label="StudyLuna.ai home" className="flex min-w-0 items-center gap-2"><LunaLogo size={36} /><span className="text-lg font-bold text-foreground sm:text-xl">StudyLuna.ai</span></Link>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <NotificationBell />
          <Button variant="ghost" size="icon" aria-label="Search" title="Search" onClick={() => setSearchOpen(true)}><Search /></Button>
          <Button asChild variant="outline" className="hidden sm:inline-flex"><Link to={user ? "/settings" : "/auth"} search={{}}>{user ? "Account" : "Sign in"}</Link></Button>
        </div>
      </div>
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
