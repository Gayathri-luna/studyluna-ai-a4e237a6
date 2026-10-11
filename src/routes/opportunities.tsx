import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { ONBOARDING_BRANCHES } from "@/components/ProfileOnboarding";

const TITLE = "Opportunities | StudyLuna.ai";
const DESC = "Internships, hackathons, competitions, jobs and scholarships matched to your branch and state.";

export const Route = createFileRoute("/opportunities")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OpportunitiesPage,
});

const TYPES = ["all", "internship", "hackathon", "competition", "job", "scholarship"] as const;

function daysLeft(deadline: string) {
  const d = new Date(deadline + "T23:59:59");
  return Math.ceil((d.getTime() - Date.now()) / 86_400_000);
}

function OpportunitiesPage() {
  const { user } = useAuth();
  const [type, setType] = useState<string>("all");
  const [branch, setBranch] = useState("all");
  const [state, setState] = useState("");

  const { data: profile } = useQuery({
    queryKey: ["profile-location", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("branch, state").eq("id", user!.id).maybeSingle();
      return data;
    },
  });

  useEffect(() => {
    if (profile?.branch) setBranch(profile.branch);
    if (profile?.state) setState(profile.state);
  }, [profile]);

  const { data = [], isLoading, error, refetch } = useQuery({
    queryKey: ["opportunities"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("opportunities")
        .select("*")
        .eq("approved", true)
        .gte("deadline", new Date().toISOString().slice(0, 10))
        .order("deadline", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const items = useMemo(
    () =>
      data.filter(
        (o) =>
          (type === "all" || o.type === type) &&
          (branch === "all" || o.branches.includes(branch)) &&
          (!state.trim() ||
            [o.state, o.city].some((v) => v?.toLowerCase().includes(state.trim().toLowerCase()))),
      ),
    [data, type, branch, state],
  );

  const select = "h-11 rounded-xl border border-border bg-card px-3 text-sm text-foreground";

  return (
    <div className="night-sky min-h-screen px-4 pb-28 pt-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-extrabold">🌙 Opportunities</h1>
        <p className="mt-1 text-muted-foreground">Nearest deadlines first.</p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select aria-label="Type" className={select} value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => (
              <option key={t} value={t}>{t === "all" ? "All types" : t.charAt(0).toUpperCase() + t.slice(1)}</option>
            ))}
          </select>
          <select aria-label="Branch" className={select} value={branch} onChange={(e) => setBranch(e.target.value)}>
            <option value="all">All branches</option>
            {ONBOARDING_BRANCHES.map((b) => <option key={b.slug} value={b.slug}>{b.label}</option>)}
          </select>
          <input aria-label="Location" className={select} placeholder="State or city" value={state} onChange={(e) => setState(e.target.value)} />
        </div>

        {isLoading && <p className="mt-8 text-muted-foreground">Loading…</p>}
        {error && (
          <div className="mt-8 rounded-2xl border border-border bg-card p-5">
            <p>Could not load opportunities.</p>
            <button className="mt-2 text-primary underline" onClick={() => refetch()}>Try again</button>
          </div>
        )}
        {!isLoading && !error && items.length === 0 && (
          <div className="mt-8 rounded-2xl border border-border bg-card p-6 text-center">
            <p>No matches. Try clearing a filter.</p>
            <button className="mt-2 text-primary underline" onClick={() => { setType("all"); setBranch("all"); setState(""); }}>Show all</button>
          </div>
        )}

        <ul className="mt-6 space-y-4">
          {items.map((o) => {
            const left = daysLeft(o.deadline);
            return (
              <li key={o.id} className="rounded-2xl border border-border bg-card/80 p-5 backdrop-blur">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold capitalize">{o.type}</span>
                  <span className="rounded-full bg-badge px-2.5 py-0.5 text-xs font-bold text-badge-foreground">
                    {left <= 0 ? "Last day" : `${left} day${left === 1 ? "" : "s"} left`}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold">{o.title}</h2>
                {o.description && <p className="mt-1 text-sm text-muted-foreground">{o.description}</p>}
                <p className="mt-2 text-xs text-muted-foreground">
                  📍 {[o.city, o.state].filter(Boolean).join(", ") || "Anywhere"} · Deadline {o.deadline}
                </p>
                <a href={o.link} target="_blank" rel="noopener noreferrer nofollow"
                  className="mt-4 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">
                  View details
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
