import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ONBOARDING_BRANCHES } from "@/components/ProfileOnboarding";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import type { FeedPrefs } from "@/lib/feed";

const INTERESTS = [
  "AI", "Web Development", "App Development", "Data Science", "Embedded Systems",
  "Robotics", "Cybersecurity", "Design", "Startups", "Government jobs", "Higher studies",
];
const CATEGORIES = ["internship", "hackathon", "competition", "job", "scholarship"];
const LEVELS = ["Undergraduate", "Postgraduate", "Diploma", "Other"];
const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "PG"];
const LANGS = ["english", "telugu", "hindi"];

const SKIP_KEY = "feed-onboarding-skipped";
export const feedOnboardingSkipped = () => sessionStorage.getItem(SKIP_KEY) === "1";
const markSkipped = () => sessionStorage.setItem(SKIP_KEY, "1");

type FeedPrefDraft = Omit<FeedPrefs, "user_id" | "created_at" | "updated_at">;

const empty: FeedPrefDraft = {
  education_level: "Undergraduate",
  academic_year: "2nd year",
  skills: [],
  interests: [],
  career_goal: "",
  career_target_year: null,
  categories: ["internship", "hackathon", "competition"],
  digest_frequency: "daily",
  language: "english",
  location_consent: false,
  city: "",
  state: "",
};

const field = "w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-foreground";

function Chips({ options, selected, onToggle }: { options: string[]; selected: string[]; onToggle: (value: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = selected.includes(option);
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(option)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${active ? "bg-primary text-primary-foreground" : "bg-accent/50 text-foreground"}`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

export function FeedOnboarding({ skillOptions, initial, onDone }: { skillOptions: string[]; initial?: FeedPrefs | null; onDone: () => void }) {
  const { user, branch, setBranch } = useAuth();
  const [step, setStep] = useState(0);
  const [selectedBranch, setSelectedBranch] = useState(branch ?? "cse");
  const [form, setForm] = useState<FeedPrefDraft>(() => (initial ? { ...empty, ...initial } : empty));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customInterest, setCustomInterest] = useState("");

  const toggle = (key: "skills" | "interests" | "categories", value: string) =>
    setForm((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value] }));

  const save = async () => {
    if (!user) return;
    setSaving(true);
    setError(null);
    setBranch(selectedBranch);
    const { error: upsertError } = await supabase.from("feed_preferences").upsert({ user_id: user.id, ...form });
    setSaving(false);
    if (upsertError) {
      setError("Couldn't save your preferences. Please try again.");
      return;
    }
    onDone();
  };

  const steps = [
    {
      title: "About your studies",
      body: (
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm"><span className="mb-1 block font-medium">Education level</span>
            <select className={field} value={form.education_level ?? ""} onChange={(e) => setForm({ ...form, education_level: e.target.value })}>
              {LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
          <label className="text-sm"><span className="mb-1 block font-medium">Branch</span>
            <select className={field} value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)}>
              {ONBOARDING_BRANCHES.map((b) => <option key={b.slug} value={b.slug}>{b.label}</option>)}
            </select>
          </label>
          <label className="text-sm"><span className="mb-1 block font-medium">Year</span>
            <select className={field} value={form.academic_year ?? ""} onChange={(e) => setForm({ ...form, academic_year: e.target.value })}>
              {YEARS.map((y) => <option key={y}>{y}</option>)}
            </select>
          </label>
        </div>
      ),
    },
    {
      title: "Your skills",
      body: (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Pick what you already know — listings match to it, and we show what's worth building next.</p>
          <Chips options={skillOptions.length > 0 ? skillOptions : ["Python", "JavaScript", "C/C++", "SQL"]} selected={form.skills} onToggle={(v) => toggle("skills", v)} />
        </div>
      ),
    },
    {
      title: "Interests & career goal",
      body: (
        <div className="space-y-4">
          <Chips options={INTERESTS} selected={form.interests} onToggle={(v) => toggle("interests", v)} />
          <div className="flex gap-2">
            <input className={field} placeholder="Add your own interest" value={customInterest} onChange={(e) => setCustomInterest(e.target.value)} />
            <Button type="button" variant="outline" onClick={() => { if (customInterest.trim()) { toggle("interests", customInterest.trim()); setCustomInterest(""); } }}>Add</Button>
          </div>
          <label className="block text-sm"><span className="mb-1 block font-medium">Career goal (optional)</span>
            <input className={field} placeholder="e.g. AI engineer, embedded developer" value={form.career_goal ?? ""} onChange={(e) => setForm({ ...form, career_goal: e.target.value })} />
          </label>
        </div>
      ),
    },
    {
      title: "What to alert you about",
      body: (
        <div className="space-y-4">
          <Chips options={CATEGORIES} selected={form.categories} onToggle={(v) => toggle("categories", v)} />
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm"><span className="mb-1 block font-medium">Digest</span>
              <select className={field} value={form.digest_frequency} onChange={(e) => setForm({ ...form, digest_frequency: e.target.value })}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="off">Off</option>
              </select>
            </label>
            <label className="text-sm"><span className="mb-1 block font-medium">Language</span>
              <select className={field} value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
                {LANGS.map((l) => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
              </select>
            </label>
          </div>
        </div>
      ),
    },
    {
      title: "Your location",
      body: (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Used only to show nearby opportunities. Type your city and state — nothing is auto-detected and your device location is never taken.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm"><span className="mb-1 block font-medium">City</span>
              <input className={field} placeholder="e.g. Vijayawada" value={form.city ?? ""} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </label>
            <label className="text-sm"><span className="mb-1 block font-medium">State</span>
              <input className={field} placeholder="e.g. Andhra Pradesh" value={form.state ?? ""} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            </label>
          </div>
        </div>
      ),
    },
  ];

  const current = steps[step]!;

  return (
    <div className="rounded-2xl border border-border bg-card/80 p-5 backdrop-blur sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Set up your feed <span className="text-sm font-normal text-muted-foreground">({step + 1}/{steps.length})</span></h2>
          <p className="mt-1 text-sm font-medium">{current.title}</p>
        </div>
        <Button variant="ghost" size="icon" aria-label="Skip setup for now" onClick={() => { markSkipped(); onDone(); }}><X /></Button>
      </div>
      <div className="mt-5">{current.body}</div>
      {error && <p className="mt-4 text-sm text-destructive" role="alert">{error}</p>}
      <div className="mt-6 flex items-center justify-between gap-3">
        <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}><ChevronLeft /> Back</Button>
        {step < steps.length - 1
          ? <Button onClick={() => setStep((s) => s + 1)}>Next <ChevronRight /></Button>
          : <Button onClick={() => void save()} disabled={saving || !user}>{saving ? <Loader2 className="animate-spin" /> : <Check />} {user ? "Save preferences" : "Sign in to save"}</Button>}
      </div>
    </div>
  );
}
