import { Link, useRouterState } from "@tanstack/react-router";
import { Home, GraduationCap, LayoutGrid, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

const ITEMS = [
  { label: "Home", to: "/", icon: Home },
  { label: "Student Hub", to: "/hub", icon: GraduationCap, search: { tab: "learning" } },
  { label: "Categories", to: "/categories", icon: LayoutGrid },
  { label: "Settings", to: "/settings", icon: Settings },
] as const;

export function BottomNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid h-20 max-w-xl grid-cols-4 gap-1 px-2 py-2">
        {ITEMS.map(({ label, to, icon: Icon, ...rest }) => {
          const active = to === "/categories" ? /^\/(categories|roadmaps|subjects|skills|projects|government-jobs)/.test(pathname) : pathname === to;
          return (
            <Button key={to} asChild variant="ghost" className={`h-full min-w-0 flex-col gap-1 rounded-xl px-1 text-xs ${active ? "bg-accent text-primary" : "text-muted-foreground"}`}>
              <Link to={to} search={"search" in rest ? rest.search : {}} aria-current={active ? "page" : undefined}>
                <Icon className="!size-5" aria-hidden="true" />
                <span className="text-[11px] font-semibold sm:text-sm">{label}</span>
              </Link>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}