import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  UserRound, Shield, FileText, Mail, LogOut, ChevronRight, LayoutList,
  BookOpen, Palette, Languages, Target, Accessibility, Bell, Moon, Sun,
  Monitor, Check, Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useIsAdmin } from "@/lib/scribd";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { applyTheme, THEME_STORAGE_KEY, type Theme } from "@/components/ThemeToggle";

const DESCRIPTION = "Personalize your StudyLuna experience, manage learning goals, and find privacy and support.";
const LANGUAGE_KEY = "luna-language";
const languageStorageKey = (userId: string | null) => `${LANGUAGE_KEY}:${userId ?? "guest"}`;

const themes: { value: Theme; label: string; description: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", description: "Bright and clean", icon: Sun },
  { value: "circuit", label: "Cosmic", description: "StudyLuna's deep-space look", icon: Moon },
];

const languages = [
  { value: "en", label: "English" },
  { value: "te", label: "తెలుగు (Telugu)" },
  { value: "hi", label: "हिन्दी (Hindi)" },
];

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [
    { title: "Settings | StudyLuna.ai" },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: "Settings | StudyLuna.ai" },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user, loading } = useAuth();
  const { isAdmin, loading: roleLoading } = useIsAdmin();
  const [busy, setBusy] = useState(false);
  const [theme, setTheme] = useState<Theme>("circuit");
  const [language, setLanguage] = useState("en");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const nextTheme: Theme = storedTheme === "light" ? "light" : "circuit";
    setTheme(nextTheme);
    applyTheme(nextTheme);
  }, []);

  useEffect(() => {
    if (loading) return;
    const storedLanguage = localStorage.getItem(languageStorageKey(user?.id ?? null));
    if (storedLanguage && languages.some((item) => item.value === storedLanguage)) {
      setLanguage(storedLanguage);
    } else {
      setLanguage("en");
    }
  }, [user?.id, loading]);

  function chooseTheme(next: Theme) {
    setTheme(next);
    localStorage.setItem(THEME_STORAGE_KEY, next);
    applyTheme(next);
    toast.success(`${next === "light" ? "Light" : "Cosmic"} theme applied.`);
  }

  function chooseLanguage(next: string) {
    setLanguage(next);
    localStorage.setItem(languageStorageKey(user?.id ?? null), next);
    toast.success("Language preference saved.");
  }

  async function signOut() {
    setBusy(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      await queryClient.cancelQueries();
      queryClient.clear();
      await navigate({ to: "/" });
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally { setBusy(false); }
  }

  const linkClass = "mb-3 flex min-h-16 items-center gap-4 rounded-xl border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-accent";
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Sparkles className="size-6" /></span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your space, your way</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Settings</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">Make StudyLuna comfortable for the way you like to learn and work.</p>
        </div>
      </div>

      <section className="mt-9 rounded-2xl border border-border bg-card/70 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <Palette className="size-5 text-primary" />
          <div><h2 className="font-semibold text-foreground">Appearance</h2><p className="text-xs text-muted-foreground">Choose the look you prefer.</p></div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {themes.map(({ value, label, description, icon: Icon }) => {
            const active = theme === value;
            return <button key={value} type="button" onClick={() => chooseTheme(value)} aria-pressed={active}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${active ? "border-primary bg-primary/10" : "border-border hover:bg-accent"}`}>
              <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-foreground"><Icon className="size-5" /></span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-foreground">{label}</span><span className="block text-xs text-muted-foreground">{description}</span></span>
              {active && <Check className="size-4 text-primary" />}
            </button>;
          })}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Your theme is applied immediately and remembered on this device.</p>
      </section>

      <section className="mt-4 rounded-2xl border border-border bg-card/70 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <Languages className="size-5 text-primary" />
          <div><h2 className="font-semibold text-foreground">Language preference</h2><p className="text-xs text-muted-foreground">Choose the language you prefer.</p></div>
        </div>
        <label htmlFor="language-preference" className="mt-4 block text-sm font-medium text-foreground">Preferred language</label>
        <select id="language-preference" value={language} onChange={(event) => chooseLanguage(event.target.value)}
          className="mt-2 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring sm:max-w-sm">
          {languages.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <p className="mt-3 text-xs text-muted-foreground">This saves your language preference. Full interface translations are being introduced progressively; not every screen is translated yet.</p>
      </section>

      <section className="mt-4 rounded-2xl border border-border bg-card/70 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <Target className="size-5 text-primary" />
          <div><h2 className="font-semibold text-foreground">Goals & progress</h2><p className="text-xs text-muted-foreground">Keep your plans and progress in one place.</p></div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link to="/my-plan" className={linkClass}><Target className="size-5 text-primary" /><span className="flex-1">My learning goals</span><ChevronRight className="size-4 text-muted-foreground" /></Link>
          <Link to="/progress" className={linkClass}><Sparkles className="size-5 text-primary" /><span className="flex-1">Progress & achievements</span><ChevronRight className="size-4 text-muted-foreground" /></Link>
        </div>
        <p className="text-xs text-muted-foreground">Learning plans are currently saved locally on this device and separated by signed-in account.</p>
      </section>

      <section className="mt-4 rounded-2xl border border-border bg-card/70 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <UserRound className="size-5 text-primary" />
          <div><h2 className="font-semibold text-foreground">Account</h2><p className="text-xs text-muted-foreground">{loading ? "Checking account…" : user ? "Signed in to StudyLuna" : "Using StudyLuna as a guest"}</p></div>
        </div>
        {!loading && (user ? <Button className="mt-4" variant="outline" disabled={busy} onClick={() => void signOut()}><LogOut />{busy ? "Signing out…" : "Sign out"}</Button> : <Button asChild className="mt-4"><Link to="/auth" search={{ redirect: "/settings" }}>Sign in</Link></Button>)}
      </section>

      <section className="mt-4 rounded-2xl border border-border bg-card/70 p-5 sm:p-6">
        <div className="flex items-center gap-3"><Accessibility className="size-5 text-primary" /><div><h2 className="font-semibold text-foreground">Accessibility & comfort</h2><p className="text-xs text-muted-foreground">StudyLuna respects your device's reduced-motion preference.</p></div></div>
        <p className="mt-3 text-xs text-muted-foreground">More controls, including font size and animation preferences, can be added as the personalization system grows.</p>
      </section>

      {!roleLoading && isAdmin && (
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Admin</h2>
          {[{ to: "/admin/smart-feed", label: "Admin desk", icon: LayoutList }, { to: "/admin/scribd", label: "Scribd materials", icon: BookOpen }].map(({ to, label, icon: Icon }) => <Link key={to} to={to} className={linkClass}><Icon className="size-5 text-primary" />{label}<ChevronRight className="ml-auto size-4 text-muted-foreground" /></Link>)}
        </section>
      )}

      <section className="mt-8">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Help & privacy</h2>
        {[{ to: "/privacy-policy", label: "Privacy", icon: Shield }, { to: "/terms-of-service", label: "Terms", icon: FileText }, { to: "/contact", label: "Contact", icon: Mail }].map(({ to, label, icon: Icon }) => <Link key={to} to={to} className={linkClass}><Icon className="size-5 text-primary" />{label}<ChevronRight className="ml-auto size-4 text-muted-foreground" /></Link>)}
      </section>
    </div>
  );
}
