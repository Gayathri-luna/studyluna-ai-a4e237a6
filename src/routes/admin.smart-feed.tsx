import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, Briefcase, Headphones, Loader2, Mic, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { useIsAdmin } from "@/lib/scribd";
import { ONBOARDING_BRANCHES } from "@/components/ProfileOnboarding";
import { daysLeft, type Opportunity, type Podcast, type Skill } from "@/lib/feed";
import {
  createOpportunity,
  createPodcast,
  createSkill,
  deleteOpportunity,
  deletePodcast,
  deleteSkill,
  setOpportunityApproved,
  setPodcastPublished,
  setSkillPublished,
  updateOpportunity,
  updatePodcast,
  updateSkill,
  useAdminList,
  type OpportunityInput,
  type PodcastInput,
  type SkillInput,
} from "@/lib/admin-feed";

const TITLE = "Admin Desk | StudyLuna.ai";
const DESC = "Add, edit and remove internships, hackathons, competitions, podcasts and skills.";

export const Route = createFileRoute("/admin/smart-feed")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminDeskPage,
});

const OPP_TYPES = [
  { id: "internship", label: "Internship" },
  { id: "hackathon", label: "Hackathon" },
  { id: "competition", label: "Competition" },
  { id: "job", label: "Job / hiring" },
  { id: "scholarship", label: "Scholarship" },
];

const PODCAST_CATEGORIES = [
  { id: "career", label: "CEO & founder talks" },
  { id: "tech", label: "Tech" },
];

const SKILL_CATEGORY_ID = "skill-category-options";

const field =
  "w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary/60";
const smallBtn =
  "inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground";

type Tab = "opportunities" | "podcasts" | "skills";

function AdminDeskPage() {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: roleLoading } = useIsAdmin();
  const [tab, setTab] = useState<Tab>("opportunities");

  if (authLoading || roleLoading) {
    return (
      <div className="flex justify-center px-4 py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!user || !isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-foreground">Admins only</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This desk manages listings, podcasts and skills, and is restricted to administrators.
        </p>
        <Link to="/settings" className="mt-6 inline-block text-sm text-primary hover:underline">
          Back to Settings
        </Link>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: typeof Briefcase }[] = [
    { id: "opportunities", label: "Opportunities", icon: Briefcase },
    { id: "podcasts", label: "Podcasts", icon: Mic },
    { id: "skills", label: "Skills", icon: BadgeCheck },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold text-foreground">Admin desk</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Add, edit and remove listings, podcasts and skills. Approved opportunities and published
        episodes appear to students right away.
      </p>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              tab === id
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {tab === "opportunities" && <OpportunitiesTab />}
      {tab === "podcasts" && <PodcastsTab />}
      {tab === "skills" && <SkillsTab />}
    </div>
  );
}

/* ---------------- Opportunities ---------------- */

const emptyOpp: OpportunityInput = {
  title: "",
  type: "internship",
  branches: [],
  city: "",
  state: "",
  deadline: "",
  link: "",
  description: "",
  required_skills: [],
  source_verified: true,
  source_name: "",
  remote: false,
  approved: true,
};

function OpportunitiesTab() {
  const { items, loading, reload } = useAdminList<Opportunity>("opportunities", true);
  const [form, setForm] = useState<OpportunityInput>(emptyOpp);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.deadline) {
      toast.error("Title and deadline are required.");
      return;
    }
    let link: URL;
    try {
      link = new URL(form.link.trim());
    } catch {
      toast.error("Enter a valid https application link.");
      return;
    }
    if (link.protocol !== "https:" || link.username || link.password) {
      toast.error("The application link must be a plain https URL.");
      return;
    }
    if (form.branches.length === 0) {
      toast.error("Pick at least one branch (or All branches).");
      return;
    }
    setSaving(true);
    const payload = { ...form, link: link.href };
    const { error } = editingId
      ? await updateOpportunity(editingId, payload)
      : await createOpportunity(payload);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(
      editingId ? "Listing updated" : form.approved ? "Listing added — students were alerted" : "Listing saved as draft",
    );
    setForm({ ...emptyOpp, type: form.type });
    setEditingId(null);
    void reload();
  };

  const toggleApproved = async (o: Opportunity) => {
    const { error } = await setOpportunityApproved(o.id, !o.approved);
    if (error) {
      toast.error(error.message);
      return;
    }
    void reload();
  };

  const remove = async (o: Opportunity) => {
    if (!window.confirm(`Delete "${o.title}"? This cannot be undone.`)) return;
    const { error } = await deleteOpportunity(o.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Listing deleted");
    if (editingId === o.id) {
      setEditingId(null);
      setForm(emptyOpp);
    }
    void reload();
  };

  const edit = (o: Opportunity) => {
    setEditingId(o.id);
    setForm({
      title: o.title,
      type: o.type,
      branches: [...o.branches],
      city: o.city ?? "",
      state: o.state ?? "",
      deadline: o.deadline,
      link: o.link,
      description: o.description ?? "",
      required_skills: [...(o.required_skills ?? [])],
      source_verified: o.source_verified,
      source_name: o.source_name ?? "",
      remote: o.remote,
      approved: o.approved,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleBranch = (slug: string) =>
    setForm((f) => ({
      ...f,
      branches: f.branches.includes(slug) ? f.branches.filter((b) => b !== slug) : [...f.branches, slug],
    }));

  return (
    <div className="mt-8">
      <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-border bg-card/60 p-6 sm:grid-cols-2">
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">Title</span>
          <input className={field} required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Type</span>
          <select className={field} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {OPP_TYPES.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Deadline</span>
          <input type="date" className={field} required value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
        </label>
        <fieldset className="sm:col-span-2">
          <legend className="mb-1 text-sm font-medium">Eligible branches</legend>
          <div className="flex flex-wrap gap-2">
            {ONBOARDING_BRANCHES.map((b) => (
              <label key={b.slug} className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium ${
                form.branches.includes(b.slug)
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground"
              }`}>
                <input type="checkbox" className="sr-only" checked={form.branches.includes(b.slug)} onChange={() => toggleBranch(b.slug)} />
                {b.label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="text-sm">
          <span className="mb-1 block font-medium">City (optional)</span>
          <input className={field} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">State (optional)</span>
          <input className={field} value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">Application link (https)</span>
          <input className={field} required type="url" placeholder="https://…" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">Short description</span>
          <textarea className={field} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Required skills (comma separated)</span>
          <input
            className={field}
            value={form.required_skills.join(", ")}
            onChange={(e) => setForm({ ...form, required_skills: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Source name (who announced it)</span>
          <input className={field} value={form.source_name} onChange={(e) => setForm({ ...form, source_name: e.target.value })} />
        </label>
        <div className="flex flex-wrap items-center gap-5 text-sm sm:col-span-2">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.source_verified} onChange={(e) => setForm({ ...form, source_verified: e.target.checked })} />
            Verified source
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.remote} onChange={(e) => setForm({ ...form, remote: e.target.checked })} />
            Remote
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.approved} onChange={(e) => setForm({ ...form, approved: e.target.checked })} />
            Approved (visible to students)
          </label>
        </div>
        <div className="flex gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {editingId ? "Save changes" : "Add listing"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyOpp);
              }}
              className="rounded-xl border border-border px-4 py-2.5 text-sm text-muted-foreground"
            >
              Cancel
            </button>
          )}
        </div>
        {!editingId && (
          <p className="text-xs text-muted-foreground sm:col-span-2">
            New approved listings automatically send an alert to students of the selected branches.
          </p>
        )}
      </form>

      <h2 className="mt-10 text-lg font-bold">All listings ({items.length})</h2>
      {loading && <p className="mt-3 text-sm text-muted-foreground">Loading…</p>}
      <ul className="mt-4 space-y-3">
        {items.map((o) => (
          <li key={o.id} className="rounded-xl border border-border bg-card/60 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold capitalize">{o.type}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  o.approved ? "bg-primary/10 text-primary" : "bg-badge text-badge-foreground"
                }`}
              >
                {o.approved ? "Approved" : "Draft"}
              </span>
              {o.source_verified && <BadgeCheck className="h-4 w-4 text-primary" aria-label="Verified source" />}
              <span className="ml-auto text-xs text-muted-foreground">
                {daysLeft(o.deadline) <= 0 ? "Closed" : `${daysLeft(o.deadline)}d left`} · {o.deadline}
              </span>
            </div>
            <p className="mt-2 font-semibold">{o.title}</p>
            <p className="text-xs text-muted-foreground">
              {o.branches.join(", ")}{o.city ? ` · ${o.city}` : ""}{o.state ? `, ${o.state}` : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={smallBtn} onClick={() => toggleApproved(o)}>
                {o.approved ? "Unpublish" : "Approve"}
              </button>
              <button type="button" className={smallBtn} onClick={() => edit(o)}>
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => void remove(o)}
                className="inline-flex items-center gap-1 rounded-lg border border-destructive/50 px-3 py-1.5 text-xs text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- Podcasts ---------------- */

const emptyPod: PodcastInput = {
  title: "",
  description: "",
  category: "career",
  youtube_url: "",
  channel_name: "",
  audio_url: "",
  source_url: "",
  published: true,
};

function PodcastsTab() {
  const { items, loading, reload } = useAdminList<Podcast>("podcasts", true);
  const [form, setForm] = useState<PodcastInput>(emptyPod);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.youtube_url.trim()) {
      toast.error("Title and YouTube URL are required.");
      return;
    }
    for (const [label, value] of [["YouTube URL", form.youtube_url], ["Audio URL", form.audio_url], ["Source URL", form.source_url]] as const) {
      if (!value.trim()) continue;
      let parsed: URL;
      try {
        parsed = new URL(value.trim());
      } catch {
        toast.error(`${label} is not a valid URL.`);
        return;
      }
      if (parsed.protocol !== "https:" || parsed.username || parsed.password) {
        toast.error(`${label} must be a plain https URL.`);
        return;
      }
    }
    setSaving(true);
    const { error } = editingId
      ? await updatePodcast(editingId, form)
      : await createPodcast(form);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(editingId ? "Episode updated" : "Episode added");
    setForm({ ...emptyPod, category: form.category });
    setEditingId(null);
    void reload();
  };

  const edit = (p: Podcast) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      description: p.description ?? "",
      category: p.category,
      youtube_url: p.youtube_url,
      channel_name: p.channel_name ?? "",
      audio_url: p.audio_url ?? "",
      source_url: p.source_url ?? "",
      published: p.published,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (p: Podcast) => {
    if (!window.confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    const { error } = await deletePodcast(p.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Episode deleted");
    if (editingId === p.id) {
      setEditingId(null);
      setForm(emptyPod);
    }
    void reload();
  };

  const togglePublished = async (p: Podcast) => {
    const { error } = await setPodcastPublished(p.id, !p.published);
    if (error) {
      toast.error(error.message);
      return;
    }
    void reload();
  };

  return (
    <div className="mt-8">
      <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-border bg-card/60 p-6 sm:grid-cols-2">
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">Episode title</span>
          <input className={field} required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Category</span>
          <select className={field} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {PODCAST_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Channel / podcast name</span>
          <input className={field} value={form.channel_name} onChange={(e) => setForm({ ...form, channel_name: e.target.value })} />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">YouTube URL (required)</span>
          <input className={field} required type="url" placeholder="https://www.youtube.com/watch?v=…" value={form.youtube_url} onChange={(e) => setForm({ ...form, youtube_url: e.target.value })} />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">Official audio URL (.mp3 — makes the player work)</span>
          <input className={field} type="url" placeholder="https://cdn.example.com/episode.mp3" value={form.audio_url} onChange={(e) => setForm({ ...form, audio_url: e.target.value })} />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">Episode source page</span>
          <input className={field} type="url" value={form.source_url} onChange={(e) => setForm({ ...form, source_url: e.target.value })} />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">Description</span>
          <textarea className={field} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
          Published (visible to students)
        </label>
        <div className="flex gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {editingId ? "Save changes" : "Add episode"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyPod);
              }}
              className="rounded-xl border border-border px-4 py-2.5 text-sm text-muted-foreground"
            >
              Cancel
            </button>
          )}
        </div>
        <p className="text-xs text-muted-foreground sm:col-span-2">
          Only use audio hosted by the episode's official publisher — never rehosted files.
        </p>
      </form>

      <h2 className="mt-10 flex items-center gap-2 text-lg font-bold">
        <Headphones className="h-5 w-5 text-primary" /> All episodes ({items.length})
      </h2>
      {loading && <p className="mt-3 text-sm text-muted-foreground">Loading…</p>}
      <ul className="mt-4 space-y-3">
        {items.map((p) => (
          <li key={p.id} className="rounded-xl border border-border bg-card/60 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold">
                {p.category === "career" ? "CEO & founder talks" : "Tech"}
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.published ? "bg-primary/10 text-primary" : "bg-badge text-badge-foreground"}`}>
                {p.published ? "Published" : "Hidden"}
              </span>
              <span className="ml-auto text-xs text-muted-foreground">{p.audio_url ? "Has audio" : "No audio yet"}</span>
            </div>
            <p className="mt-2 font-semibold">{p.title}</p>
            {p.channel_name && <p className="text-xs text-muted-foreground">{p.channel_name}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={smallBtn} onClick={() => togglePublished(p)}>
                {p.published ? "Hide" : "Publish"}
              </button>
              <button type="button" className={smallBtn} onClick={() => edit(p)}>
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => void remove(p)}
                className="inline-flex items-center gap-1 rounded-lg border border-destructive/50 px-3 py-1.5 text-xs text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- Skills ---------------- */

const emptySkill: SkillInput = { name: "", category: "", description: "", published: true };

function SkillsTab() {
  const { items, loading, reload } = useAdminList<Skill>("skills", true);
  const [form, setForm] = useState<SkillInput>(emptySkill);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const categories = useMemo(
    () => Array.from(new Set(items.map((s) => s.category).filter((c): c is string => Boolean(c)))).sort(),
    [items],
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Skill name is required.");
      return;
    }
    setSaving(true);
    const { error } = editingId ? await updateSkill(editingId, form) : await createSkill(form);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(editingId ? "Skill updated" : "Skill added");
    setForm(emptySkill);
    setEditingId(null);
    void reload();
  };

  const edit = (s: Skill) => {
    setEditingId(s.id);
    setForm({ name: s.name, category: s.category ?? "", description: s.description ?? "", published: s.published });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (s: Skill) => {
    if (!window.confirm(`Delete "${s.name}"? This cannot be undone.`)) return;
    const { error } = await deleteSkill(s.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Skill deleted");
    if (editingId === s.id) {
      setEditingId(null);
      setForm(emptySkill);
    }
    void reload();
  };

  const togglePublished = async (s: Skill) => {
    const { error } = await setSkillPublished(s.id, !s.published);
    if (error) {
      toast.error(error.message);
      return;
    }
    void reload();
  };

  return (
    <div className="mt-8">
      <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-border bg-card/60 p-6 sm:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1 block font-medium">Skill name</span>
          <input className={field} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Category</span>
          <input className={field} list={SKILL_CATEGORY_ID} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <datalist id={SKILL_CATEGORY_ID}>
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">Description</span>
          <textarea className={field} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
          Published (visible to students)
        </label>
        <div className="flex gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {editingId ? "Save changes" : "Add skill"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptySkill);
              }}
              className="rounded-xl border border-border px-4 py-2.5 text-sm text-muted-foreground"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2 className="mt-10 text-lg font-bold">All skills ({items.length})</h2>
      {loading && <p className="mt-3 text-sm text-muted-foreground">Loading…</p>}
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map((s) => (
          <li key={s.id} className="rounded-xl border border-border bg-card/60 p-4">
            <div className="flex items-center gap-2">
              <span className="font-semibold">{s.name}</span>
              <span className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.published ? "bg-primary/10 text-primary" : "bg-badge text-badge-foreground"}`}>
                {s.published ? "Published" : "Hidden"}
              </span>
            </div>
            {s.category && <p className="mt-1 text-xs text-muted-foreground">{s.category}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={smallBtn} onClick={() => togglePublished(s)}>
                {s.published ? "Hide" : "Publish"}
              </button>
              <button type="button" className={smallBtn} onClick={() => edit(s)}>
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => void remove(s)}
                className="inline-flex items-center gap-1 rounded-lg border border-destructive/50 px-3 py-1.5 text-xs text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
