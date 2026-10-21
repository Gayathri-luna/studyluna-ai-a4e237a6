import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { UserRound, Shield, FileText, Mail, LogOut, ChevronRight, LayoutList, BookOpen } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useIsAdmin } from "@/lib/scribd";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const DESCRIPTION = "Manage your StudyLuna.ai account and find privacy, terms and support.";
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
  const navigate = useNavigate();
  const queryClient = useQueryClient();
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
  return (
    <div className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
      <h1 className="text-4xl font-bold text-foreground">Settings</h1>
      <section className="mt-10 border-b border-border pb-8">
        <div className="flex items-center gap-4"><span className="flex size-12 items-center justify-center rounded-xl bg-accent text-primary"><UserRound /></span><div><h2 className="text-xl font-semibold">Account</h2><p className="text-muted-foreground">{loading ? "Loading…" : user ? "Signed in" : "Not signed in"}</p></div></div>
        {!loading && (user ? <Button className="mt-6" variant="outline" disabled={busy} onClick={() => void signOut()}><LogOut />{busy ? "Signing out…" : "Sign out"}</Button> : <Button asChild className="mt-6"><Link to="/auth" search={{ redirect: "/settings" }}>Sign in</Link></Button>)}
      </section>
      {!roleLoading && isAdmin && (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-semibold">Admin</h2>
          {[{ to: "/admin/smart-feed", label: "Admin desk", icon: LayoutList }, { to: "/admin/scribd", label: "Scribd materials", icon: BookOpen }].map(({ to, label, icon: Icon }) => <Link key={to} to={to} className="mb-3 flex min-h-16 items-center gap-4 rounded-xl border border-border bg-card px-5 text-lg font-medium hover:bg-accent"><Icon className="size-5 text-primary" />{label}<ChevronRight className="ml-auto size-5 text-muted-foreground" /></Link>)}
        </section>
      )}
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-semibold">Help & privacy</h2>
        {[{ to: "/privacy-policy", label: "Privacy", icon: Shield }, { to: "/terms-of-service", label: "Terms", icon: FileText }, { to: "/contact", label: "Contact", icon: Mail }].map(({ to, label, icon: Icon }) => <Link key={to} to={to} className="mb-3 flex min-h-16 items-center gap-4 rounded-xl border border-border bg-card px-5 text-lg font-medium hover:bg-accent"><Icon className="size-5 text-primary" />{label}<ChevronRight className="ml-auto size-5 text-muted-foreground" /></Link>)}
      </section>
    </div>
  );
}