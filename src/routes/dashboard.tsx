import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, BookOpen, BrainCircuit, BookmarkCheck, CalendarDays, CheckCircle2,
  Clock3, Compass, GraduationCap, Sparkles, Target, WandSparkles,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { branchBySlug } from "@/data/branches";
import { usePlan, planProgress, isDueToday } from "@/lib/planner";
import { loadThreads, type LunaThread } from "@/lib/luna-threads";
import { GamificationPanel } from "@/components/gamification/GamificationPanel";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Your Dashboard | StudyLuna.ai" },
      {
        name: "description",
        content: "Your personal learning dashboard: goals, recent AI study sessions, progress and quick paths to your next step.",
      },
      { property: "og:title", content: "Your StudyLuna Dashboard" },
      { property: "og:description", content: "Pick up where you left off and keep your learning journey moving." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

const SHORTCUTS = [
  { to: "/ai-tools", label: "AI Tools", detail: "Build a study kit, write, research or code", icon: WandSparkles },
  { to: "/hub", search: { tab: "learning" }, label: "Learning Hub", detail: "Explore subjects and learning resources", icon: GraduationCap },
  { to: "/luna-ai", label: "LunaAI Tutor", detail: "Ask questions and practise concepts", icon: BrainCircuit },
  { to: "/saved-study", label: "Saved Study Outputs", detail: "Return to notes and useful AI answers", icon: BookmarkCheck },
  { to: "/projects", label: "Projects", detail: "Turn knowledge into practical work", icon: Compass },
] as const;

function DashboardPage() {
  const { user, loading, branch } = useAuth();
  const { goals, updateGoal } = usePlan(user?.id ?? null);
  const [threads, setThreads] = useState<LunaThread[]>([]);
  const [threadOwnerId, setThreadOwnerId] = useState<string | null>(null);
  const progress = useMemo(() => planProgress(goals), [goals]);
  const todayGoals = useMemo(() => goals.filter((goal) => goal.status !== "completed" && isDueToday(goal)).slice(0, 3), [goals]);
  const branchName = (branch ? branchBySlug(branch)?.name : null) ?? "Add your learning area";
  const displayName =
    (typeof user?.user_metadata?.["full_name"] === "string" && user.user_metadata["full_name"].trim()) ||
    (typeof user?.user_metadata?.["name"] === "string" && user.user_metadata["name"].trim()) ||
    "Learner";

  useEffect(() => {
    const refresh = () => {
      const ownerId = user?.id ?? null;
      setThreadOwnerId(ownerId);
      setThreads(loadThreads(ownerId).slice(0, 3));
    };
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("luna-threads-changed", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("luna-threads-changed", refresh);
    };
  }, [user?.id]);

  const visibleThreads = threadOwnerId === (user?.id ?? null) ? threads : [];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080914]">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,.25),transparent_65%)]" /><div aria-hidden className="pointer-events-none absolute -left-32 top-72 size-80 rounded-full bg-fuchsia-500/10 blur-[100px]" /><div aria-hidden className="pointer-events-none absolute -right-32 top-[34rem] size-96 rounded-full bg-cyan-400/10 blur-[110px]" />
      <div className="container relative mx-auto max-w-7xl px-4 py-7 pb-28 sm:px-6 sm:py-10 lg:px-8">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.16em] text-violet-200">
              <Sparkles className="size-4" /> Your learning universe
            </p>
            <h1 className="mt-4 text-4xl font-black tracking-[-.045em] text-white sm:text-5xl lg:text-6xl">
              Welcome back, {loading ? "Learner" : displayName}.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              A clear view of your goals, progress and next steps.
            </p>
          </div>
          <Button asChild className="rounded-full border border-white/15 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500 px-5 text-white shadow-[0_12px_40px_rgba(139,92,246,.28)] transition hover:brightness-110">
            <Link to="/luna-ai">Continue with LunaAI <ArrowRight className="ml-2 size-4" /></Link>
          </Button>
        </header>

        {!loading && !user && (
          <section className="cosmic-panel mt-7 rounded-2xl p-5 sm:p-6">
            <p className="font-bold text-white">Sign in to keep your account connected.</p>
            <p className="mt-1 text-sm text-slate-300">Your existing local goals and study sessions remain on this device. Sign-in enables your account features.</p>
            <Button asChild variant="outline" className="mt-4 rounded-full">
              <Link to="/auth" search={{}}>Sign in</Link>
            </Button>
          </section>
        )}

        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="cosmic-panel rounded-3xl border-white/10 bg-white/[.055] p-5 shadow-[0_18px_60px_rgba(0,0,0,.18)] backdrop-blur-xl transition duration-300 hover:border-violet-300/25">
            <div className="flex items-center gap-2 text-sm text-slate-300"><Target className="size-4 text-violet-300" /> Learning goals</div>
            <p className="mt-3 text-4xl font-black tabular-nums tracking-tight text-white">{progress.total}</p>
            <p className="mt-1 text-xs text-slate-300">{progress.completed} completed · {progress.inProgress} in progress</p>
            <Link to="/my-plan" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet-300 hover:text-sky-200">Manage plan <ArrowRight className="size-3" /></Link>
          </div>
          <div className="cosmic-panel rounded-3xl border-white/10 bg-white/[.055] p-5 shadow-[0_18px_60px_rgba(0,0,0,.18)] backdrop-blur-xl transition duration-300 hover:border-violet-300/25">
            <div className="flex items-center gap-2 text-sm text-slate-300"><CheckCircle2 className="size-4 text-sky-300" /> Plan completion</div>
            <p className="mt-3 text-4xl font-black tabular-nums tracking-tight text-white">{progress.percent}%</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Learning plan completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent}>
              <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-sky-400 transition-[width]" style={{ width: `${progress.percent}%` }} />
            </div>
            <p className="mt-2 text-xs text-slate-300">Based on goals you mark completed</p>
          </div>
          <div className="cosmic-panel rounded-3xl border-white/10 bg-white/[.055] p-5 shadow-[0_18px_60px_rgba(0,0,0,.18)] backdrop-blur-xl transition duration-300 hover:border-violet-300/25">
            <div className="flex items-center gap-2 text-sm text-slate-300"><BookOpen className="size-4 text-violet-300" /> Learning focus</div>
            <p className="mt-3 truncate text-xl font-extrabold tracking-tight text-white">{branchName}</p>
            <p className="mt-1 text-xs text-slate-300">Your selected study area</p>
            <Link to="/settings" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet-300 hover:text-sky-200">Account settings <ArrowRight className="size-3" /></Link>
          </div>
        </section>

        <section className="cosmic-panel mt-8 rounded-3xl border-violet-300/20 bg-gradient-to-br from-violet-500/15 via-fuchsia-500/[.07] to-cyan-400/[.08] p-5 shadow-[0_20px_70px_rgba(0,0,0,.2)] backdrop-blur-xl sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.16em] text-sky-300">A manageable next step</p>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-white">Today’s learning focus</h2>
              <p className="mt-1 text-sm text-slate-300">Your active goals scheduled for today, based on the plan saved on this device.</p>
            </div>
            <Link to="/my-plan" className="text-xs font-semibold text-violet-300 hover:text-sky-200">Manage goals <ArrowRight className="ml-1 inline size-3" /></Link>
          </div>
          {todayGoals.length ? (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {todayGoals.map((goal) => (
                <li key={goal.id} className="rounded-xl border border-white/10 bg-white/[.035] p-4">
                  <p className="font-bold text-white">{goal.topic}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-300">{goal.goal}</p>
                  {goal.dailyMinutes ? <p className="mt-2 text-xs text-sky-200">{goal.dailyMinutes} min planned</p> : null}
                  <Button size="sm" variant="outline" className="mt-3 rounded-full" onClick={() => updateGoal(goal.id, { status: "completed" })}>
                    <CheckCircle2 className="mr-1.5 size-3.5" /> Mark complete
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-white/15 p-4">
              <p className="text-sm font-medium text-white">No active goals scheduled for today.</p>
              <p className="mt-1 text-xs text-slate-300">Add a goal or choose a study schedule to give your next session a clear direction.</p>
              <Button asChild size="sm" variant="outline" className="mt-3 rounded-full"><Link to="/my-plan">Create a learning goal</Link></Button>
            </div>
          )}
          {goals.length > 3 && <p className="mt-3 text-xs text-slate-300">Showing up to three goals. Your complete plan remains available in My Learning Plan.</p>}
        </section>

        <section className="mt-10">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-sky-300">Your momentum</p><h2 className="mt-1 text-2xl font-bold text-white">Progress snapshot</h2></div>
            <Link to="/progress" className="text-xs font-semibold text-violet-300 hover:text-sky-200">View all progress <ArrowRight className="ml-1 inline size-3" /></Link>
          </div>
          <GamificationPanel compact />
        </section>

        <section className="mt-10">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-violet-300">Pick up where you left off</p><h2 className="mt-1 text-2xl font-bold text-white">Recent AI sessions</h2></div>
            <Link to="/luna-ai" className="text-xs font-semibold text-violet-300 hover:text-sky-200">Open LunaAI <ArrowRight className="ml-1 inline size-3" /></Link>
          </div>
          {visibleThreads.length ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {visibleThreads.map((thread) => (
                <Link key={thread.id} to="/luna-ai/$threadId" params={{ threadId: thread.id }} className="cosmic-panel group rounded-2xl p-4 transition-transform hover:-translate-y-1">
                  <div className="flex items-center justify-between gap-2"><span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-violet-200">{thread.mode}</span><Clock3 className="size-4 text-slate-300" /></div>
                  <p className="mt-4 line-clamp-2 font-bold text-white">{thread.title || "Study session"}</p>
                  <p className="mt-2 text-xs text-slate-300">{thread.updatedAt ? new Date(thread.updatedAt).toLocaleDateString() : "Saved session"}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-200">Continue <ArrowRight className="size-3 transition-transform group-hover:translate-x-1" /></span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="cosmic-panel rounded-3xl border-white/10 bg-white/[.055] p-5 shadow-[0_18px_60px_rgba(0,0,0,.18)] backdrop-blur-xl transition duration-300 hover:border-violet-300/25">
              <p className="font-bold text-white">Your next useful question can start a session.</p>
              <p className="mt-1 text-sm text-slate-300">Your recent LunaAI conversations will appear here when saved on this device.</p>
              <Button asChild variant="outline" className="mt-4 rounded-full"><Link to="/luna-ai">Start a study session</Link></Button>
            </div>
          )}
        </section>

        <section className="mt-10">
          <div className="mb-4"><p className="text-xs font-semibold uppercase tracking-[.16em] text-sky-300">Explore your next step</p><h2 className="mt-1 text-2xl font-bold text-white">Your learning shortcuts</h2></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SHORTCUTS.map((shortcut) => {
              const { label, detail, icon: Icon } = shortcut;
              const card = (
                <>
                  <span className="flex size-10 items-center justify-center rounded-xl bg-violet-400/10 text-violet-200"><Icon className="size-5" /></span>
                  <h3 className="mt-4 font-bold text-white">{label}</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-300">{detail}</p>
                  <ArrowRight className="mt-4 size-4 text-sky-200 transition-transform group-hover:translate-x-1" />
                </>
              );
              const className = "cosmic-panel group rounded-2xl p-5 transition-all hover:-translate-y-1 hover:border-violet-300/40";
              return "search" in shortcut ? (
                <Link key={shortcut.to} to={shortcut.to} search={shortcut.search} className={className}>{card}</Link>
              ) : (
                <Link key={shortcut.to} to={shortcut.to} className={className}>{card}</Link>
              );
            })}
          </div>
        </section>

        <section className="cosmic-panel mt-10 rounded-2xl p-5 sm:p-6">
          <div className="flex items-start gap-3"><CalendarDays className="mt-1 size-5 text-violet-300" /><div><h2 className="font-bold text-white">A small next step is enough.</h2><p className="mt-1 text-sm text-slate-300">Choose one goal, work on it, then update its status in your learning plan. Your dashboard reflects the progress you record.</p><Button asChild variant="outline" className="mt-4 rounded-full"><Link to="/my-plan">Open my learning plan <ArrowRight className="ml-2 size-4" /></Link></Button></div></div>
        </section>
      </div>
    </div>
  );
}
