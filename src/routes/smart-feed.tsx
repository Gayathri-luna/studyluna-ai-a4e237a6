import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, BookmarkCheck, Check, ExternalLink, Lightbulb, Share2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { FeedOnboarding, feedOnboardingSkipped } from "@/components/FeedOnboarding";
import { useBookmarks } from "@/lib/bookmarks";
import {
  daysLeft,
  rankForYou,
  safeExternalUrl,
  whyLine,
  type FeedPrefs,
  type Opportunity,
  type Scored,
  type StudentFeedContext,
} from "@/lib/feed";
import { didYouKnowFor } from "@/data/didYouKnow";
import { Button } from "@/components/ui/button";

const TITLE = "Smart Feed | StudyLuna.ai";
const DESC = "A personalized feed of nearby and online internships, hackathons, competitions, jobs and scholarships, matched to your branch, skills, interests and location.";

export const Route = createFileRoute("/smart-feed")({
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
  component: SmartFeedPage,
});

const TABS = [
  { key: "foryou", label: "For You" },
  { key: "nearby", label: "Nearby" },
  { key: "global", label: "Global" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

function SmartFeedPage() {
  const { user, branch } = useAuth();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<TabKey>("foryou");
  const [showSetup, setShowSetup] = useState(false);

  const prefsQ = useQuery({
    queryKey: ["feed-preferences", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("feed_preferences").select("*").eq("user_id", user!.id).maybeSingle();
      return (data ?? null) as FeedPrefs | null;
    },
  });

  const skillsQ = useQuery({
    queryKey: ["published-skill-names"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data } = await supabase.from("skills").select("name").eq("published", true).order("name");
      return (data ?? []).map((row) => row.name);
    },
  });

  const opsQ = useQuery({
    queryKey: ["smart-feed-opportunities"],
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("opportunities")
        .select("*")
        .eq("approved", true)
        .gte("deadline", new Date().toISOString().slice(0, 10))
        .order("deadline", { ascending: true });
      if (error) throw error;
      return data as Opportunity[];
    },
  });

  const prefs = prefsQ.data ?? null;
  const signedIn = Boolean(user);
  const needsSetup = signedIn && !prefs && !prefsQ.isLoading && !feedOnboardingSkipped();

  const ctx: StudentFeedContext = useMemo(
    () => ({
      branch: branch ?? "cse",
      city: prefs?.location_consent ? (prefs.city ?? "") : "",
      state: prefs?.location_consent ? (prefs.state ?? "") : "",
      skills: prefs?.skills ?? [],
      interests: prefs?.interests ?? [],
      careerGoal: prefs?.career_goal ?? "",
      categories: prefs?.categories ?? [],
    }),
    [branch, prefs],
  );

  const ops = opsQ.data ?? [];

  const ranked = useMemo(() => (prefs ? rankForYou(ops, ctx).map((r) => ({ ...r, scored: r.scored as Scored })) : []), [ops, ctx, prefs]);

  const nearby = useMemo(() => {
    const city = ctx.city.toLowerCase().trim();
    const state = ctx.state.toLowerCase().trim();
    return ops.filter((o) => (city !== "" && o.city?.toLowerCase().includes(city)) || (state !== "" && o.state?.toLowerCase().includes(state)) || o.remote);
  }, [ops, ctx]);

  const fact = useMemo(() => didYouKnowFor(ctx.interests), [ctx.interests]);

  if (signedIn && (needsSetup || showSetup)) {
    return (
      <div className="night-sky min-h-screen px-4 pb-28 pt-8">
        <div className="mx-auto max-w-2xl">
          <FeedOnboarding
            skillOptions={skillsQ.data ?? []}
            initial={prefs}
            onDone={() => {
              setShowSetup(false);
              void queryClient.invalidateQueries({ queryKey: ["feed-preferences", user?.id] });
              toast.success("Your feed is ready");
            }}
          />
        </div>
      </div>
    );
  }

  const items: { op: Opportunity; scored?: Scored }[] =
    tab === "foryou" ? ranked : tab === "nearby" ? nearby.map((op) => ({ op })) : ops.map((op) => ({ op }));

  return (
    <div className="night-sky min-h-screen px-4 pb-28 pt-8">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold">🌙 Smart Feed</h1>
            <p className="mt-1 text-sm text-muted-foreground">Internships, hackathons, competitions, jobs and scholarships — matched to you.</p>
          </div>
          {signedIn && (
            <Button variant="outline" size="sm" className="shrink-0" onClick={() => setShowSetup(true)}>
              <Sparkles className="size-4" /> {prefs ? "Edit my feed" : "Set up my feed"}
            </Button>
          )}
        </div>

        {signedIn && !prefs && (
          <div className="mt-4 rounded-2xl border border-border bg-card/80 p-4 text-sm backdrop-blur">
            <p className="font-medium">Your feed is not personalized yet.</p>
            <p className="mt-1 text-muted-foreground">Set up takes about a minute — pick your branch, skills, interests and location (optional).</p>
            <Button size="sm" className="mt-3" onClick={() => setShowSetup(true)}>Set up my feed</Button>
          </div>
        )}
        {!signedIn && (
          <div className="mt-4 rounded-2xl border border-border bg-card/80 p-4 text-sm backdrop-blur">
            <p className="font-medium">Sign in to personalize this feed.</p>
            <p className="mt-1 text-muted-foreground">Your branch, skills and interests decide what shows first. Location is optional and never auto-detected.</p>
            <Button asChild size="sm" className="mt-3">
              <Link to="/auth" search={{}}>Sign in</Link>
            </Button>
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-primary/30 bg-card/80 p-5 backdrop-blur">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">💡 Do you know?</p>
          <p className="mt-2 text-[15px] font-medium leading-relaxed">{fact.fact}</p>
          <p className="mt-2 text-xs text-muted-foreground">{fact.topic} · A new fact every day</p>
        </div>

        <div role="tablist" aria-label="Feed tabs" className="mt-6 flex gap-2 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === t.key ? "bg-primary text-primary-foreground" : "bg-accent/50 text-foreground"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {opsQ.isLoading && <p className="mt-8 text-muted-foreground">Loading…</p>}
        {opsQ.error && (
          <div className="mt-8 rounded-2xl border border-border bg-card p-5">
            <p>Could not load the feed.</p>
            <button className="mt-2 text-primary underline" onClick={() => void opsQ.refetch()}>Try again</button>
          </div>
        )}
        {!opsQ.isLoading && !opsQ.error && items.length === 0 && (
          <div className="mt-8 rounded-2xl border border-border bg-card/80 p-6 text-center backdrop-blur">
            {tab === "nearby" ? (
              <>
                <p>No nearby matches yet.</p>
                <p className="mt-1 text-sm text-muted-foreground">Add your city in your feed setup, or check For You and Global.</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => setTab("global")}>Show everything</Button>
              </>
            ) : (
              <p>No open listings right now — new ones are added by our team. Check back soon.</p>
            )}
          </div>
        )}

        <ul className="mt-6 space-y-4">
          {items.map(({ op, scored }) => (
            <OpportunityCard key={op.id} op={op} scored={scored ?? null} personalized={tab === "foryou"} />
          ))}
        </ul>
      </div>
    </div>
  );
}

function OpportunityCard({ op, scored, personalized }: { op: Opportunity; scored: Scored | null; personalized: boolean }) {
  const { isBookmarked, toggle, signedIn } = useBookmarks("opportunity");
  const saved = isBookmarked({ kind: "opportunity", slug: op.id });
  const left = daysLeft(op.deadline);
  const link = safeExternalUrl(op.link);
  const why = personalized && scored ? whyLine(scored) : null;

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: op.title, url: op.link });
        return;
      }
      await navigator.clipboard.writeText(op.link);
      toast.success("Link copied");
    } catch {
      /* user closed the share sheet — nothing to do */
    }
  };

  return (
    <li className="rounded-2xl border border-border bg-card/80 p-5 backdrop-blur">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold capitalize">{op.type}</span>
        <span className="rounded-full bg-badge px-2.5 py-0.5 text-xs font-bold text-badge-foreground">
          {left <= 0 ? "Last day" : `${left} day${left === 1 ? "" : "s"} left`}
        </span>
        {op.source_verified && <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-semibold">✓ Verified source</span>}
      </div>
      <h2 className="mt-3 text-lg font-bold">{op.title}</h2>
      {op.description && <p className="mt-1 text-sm text-muted-foreground">{op.description}</p>}
      <p className="mt-2 text-xs text-muted-foreground">
        📍 {[op.city, op.state].filter(Boolean).join(", ") || (op.remote ? "Anywhere (remote)" : "Anywhere")} · Deadline {op.deadline}
      </p>
      {why && <p className="mt-2 text-xs font-medium text-primary">Why this: {why}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">
            Apply <ExternalLink className="ml-2 size-4" />
          </a>
        )}
        {signedIn ? (
          <Button variant="outline" size="sm" className="h-10" onClick={() => void toggle({ kind: "opportunity", slug: op.id, label: op.title, href: op.link })} aria-pressed={saved}>
            {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
            {saved ? "Saved" : "Save"}
          </Button>
        ) : (
          <Button asChild variant="outline" size="sm" className="h-10">
            <Link to="/auth" search={{}}>Sign in to save</Link>
          </Button>
        )}
        <Button variant="outline" size="sm" className="h-10" onClick={() => void share()}>
          <Share2 className="size-4" /> Share
        </Button>
      </div>
    </li>
  );
}
