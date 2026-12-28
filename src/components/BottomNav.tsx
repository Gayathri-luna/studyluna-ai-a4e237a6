import { Link, useRouterState } from "@tanstack/react-router";
import { Home, GraduationCap, BrainCircuit, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

const ITEMS = [
  { label: "Home", to: "/dashboard", icon: Home },
  { label: "Learn", to: "/hub", icon: GraduationCap, search: { tab: "learning" } },
  { label: "AI Tutor", to: "/luna-ai", icon: BrainCircuit },
  { label: "Profile", to: "/settings", icon: Settings },
] as const;

export function BottomNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <nav aria-label="Main navigation" className="student-bottom-nav fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid h-[4.5rem] max-w-xl grid-cols-4 gap-1 px-2 py-1.5">
        {ITEMS.map(({ label, to, icon: Icon, ...rest }) => {
          const active = to === "/hub" ? /^\/(hub|categories|roadmaps|subjects|skills)/.test(pathname)
            : to === "/dashboard" ? pathname === "/dashboard" || pathname === "/"
            : pathname === to || pathname.startsWith(to + "/");
          return (
            <Button key={to} asChild variant="ghost" className={`h-full min-w-0 flex-col gap-1 rounded-xl px-1 text-xs transition-all ${active ? "bg-violet-400/10 text-violet-200" : "text-muted-foreground hover:bg-white/5"}`}>
              <Link to={to} search={"search" in rest ? rest.search : {}} aria-current={active ? "page" : undefined}>
                <Icon className="!size-5" aria-hidden="true" />
                <span className="text-[11px] font-semibold">{label}</span>
              </Link>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
