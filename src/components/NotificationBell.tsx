import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Check, CheckCheck, Loader2, Moon, RefreshCw } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";

const FILTERS = [
  { id: "all", label: "All", cats: [] as string[] },
  { id: "jobs", label: "Hiring", cats: ["hiring", "job", "trending"] },
  { id: "internship", label: "Internships", cats: ["internship"] },
  { id: "events", label: "Hackathons & contests", cats: ["hackathon", "competition"] },
  { id: "podcast", label: "Podcasts", cats: ["podcast"] },
  { id: "plan", label: "My plan", cats: ["reminder"] },
  { id: "other", label: "Updates", cats: ["opportunity", "exam", "news", "scholarship"] },
];

function safeLink(value: string | null) {
  if (!value) return null;
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export function NotificationBell() {
  const { user, branch } = useAuth();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const queryClient = useQueryClient();
  const queryKey = ["notifications", user?.id, branch];
  const query = useQuery({
    queryKey,
    enabled: Boolean(user),
    refetchInterval: 60_000,
    queryFn: async () => {
      if (!user) return { items: [], tasks: [] };
      const today = new Date().toISOString().slice(0, 10);
      const [notifications, reads, profile, tasks] = await Promise.all([
        supabase.from("notifications").select("*").order("created_at", { ascending: false }),
        supabase.from("notification_reads").select("notification_id").eq("user_id", user.id),
        supabase.from("profiles").select("branch").eq("id", user.id).maybeSingle(),
        supabase.from("study_plan_tasks").select("id,title,detail,scheduled_for").eq("user_id", user.id).eq("done", false).lte("scheduled_for", today).order("scheduled_for").limit(10),
      ]);
      if (notifications.error) throw notifications.error;
      if (reads.error) throw reads.error;
      if (profile.error) throw profile.error;
      const selectedBranch = (profile.data?.branch || branch || "").toLowerCase();
      const readIds = new Set(reads.data.map((item) => item.notification_id));
      return {
        items: notifications.data
          .filter((item) => item.branches.length === 0 || item.branches.some((b) => b.toLowerCase() === selectedBranch))
          .map((item) => ({ ...item, read: readIds.has(item.id) })),
        tasks: tasks.data ?? [],
      };
    },
  });
  const items = query.data?.items ?? [];
  const tasks = query.data?.tasks ?? [];
  const unread = items.filter((item) => !item.read);
  const badge = unread.length + tasks.length;

  // Remind once per session about new unread alerts and due plan tasks.
  const reminded = useRef(new Set<string>());
  useEffect(() => {
    const fresh = [...unread.map((n) => ({ id: n.id, t: n.title })), ...tasks.map((t) => ({ id: "task-" + t.id, t: "Plan task due: " + t.title }))]
      .filter((x) => !reminded.current.has(x.id));
    if (!fresh.length) return;
    fresh.forEach((x) => reminded.current.add(x.id));
    const text = fresh.length === 1 ? fresh[0]!.t : `${fresh.length} new alerts and reminders`;
    toast("StudyLuna reminder", { description: text, action: { label: "Open", onClick: () => setOpen(true) } });
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "granted") new Notification("StudyLuna.ai", { body: text });
    } catch { /* unsupported */ }
  }, [unread, tasks]);

  const markRead = useMutation({
    mutationFn: async (ids: string[]) => {
      if (!user) throw new Error("Sign in to mark notifications as read.");
      const { error } = await supabase.from("notification_reads").upsert(
        ids.map((id) => ({ user_id: user.id, notification_id: id })),
        { onConflict: "user_id,notification_id", ignoreDuplicates: true },
      );
      if (error) throw error;
    },
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ["notifications", user?.id] }); },
  });

  const active = FILTERS.find((f) => f.id === filter)!;
  const shown = filter === "plan" ? [] : items.filter((i) => !active.cats.length || active.cats.includes(i.category));
  const showTasks = filter === "all" || filter === "plan";

  const enableAlerts = () => {
    if (typeof Notification !== "undefined" && Notification.permission === "default") void Notification.requestPermission();
  };

  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) enableAlerts(); }}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" title="Notifications" aria-label={`Notifications${user && badge ? `, ${badge} unread` : ""}`}>
          <Bell />
          {user && badge > 0 && <span className="notification-count absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-bold" aria-hidden="true">{badge > 99 ? "99+" : badge}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={12} collisionPadding={12} className="night-sky w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden p-0" aria-label="Notifications list">
        <div className="flex items-center gap-2 border-b border-border px-4 py-4">
          <Moon className="size-5 shrink-0" />
          <h2 className="text-lg font-semibold">Notifications</h2>
          {user && <span className="ml-auto text-xs text-muted-foreground">{badge} new</span>}
        </div>
        {!user ? <div className="space-y-4 p-5"><p className="text-sm text-muted-foreground">Sign in to see your notifications.</p><Button asChild><Link to="/auth" onClick={() => setOpen(false)}>Sign in</Link></Button></div>
          : query.isPending ? <div className="flex items-center justify-center gap-2 p-8" role="status"><Loader2 className="size-4 animate-spin" /> Loading notifications…</div>
          : query.isError ? <div className="space-y-3 p-5" role="alert"><p>Notifications couldn't load.</p><Button variant="outline" size="sm" onClick={() => void query.refetch()}><RefreshCw /> Retry</Button></div>
          : <>
            <div className="flex gap-2 overflow-x-auto border-b border-border px-3 py-2">
              {FILTERS.map((f) => <button key={f.id} onClick={() => setFilter(f.id)} className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${filter === f.id ? "bg-primary text-primary-foreground" : "bg-accent/40"}`}>{f.label}</button>)}
            </div>
            {unread.length > 0 && <div className="flex justify-end border-b border-border px-3 py-2"><Button size="sm" variant="ghost" disabled={markRead.isPending} onClick={() => markRead.mutate(unread.map((item) => item.id))}><CheckCheck /> Mark all as read</Button></div>}
            {markRead.isError && <p className="px-4 py-2 text-sm text-destructive" role="alert">Couldn't mark as read. Please try again.</p>}
            <div className="max-h-[min(28rem,calc(100dvh-15rem))] overflow-y-auto overscroll-contain">
              {showTasks && tasks.map((t) => <div key={t.id} className="border-b border-border bg-accent/40 p-4">
                <div className="mb-2 text-xs text-muted-foreground">My plan reminder · due {t.scheduled_for}</div>
                <h3 className="break-words text-base font-semibold">{t.title}</h3>
                <p className="mt-1 break-words text-sm text-muted-foreground">{t.detail}</p>
                <Button asChild variant="outline" size="sm" className="mt-3"><Link to="/my-plan" onClick={() => setOpen(false)}>Open my plan</Link></Button>
              </div>)}
              {shown.length === 0 && !(showTasks && tasks.length) ? <div className="p-8 text-center"><Bell className="mx-auto mb-3 size-6 text-muted-foreground" /><p>Nothing here yet.</p>{filter === "plan" && <Button asChild size="sm" className="mt-3"><Link to="/my-plan" onClick={() => setOpen(false)}>Create my plan</Link></Button>}</div>
                : <ul>{shown.map((item) => {
                  const href = safeLink(item.link);
                  return <li key={item.id} className={`border-b border-border p-4 last:border-0 ${item.read ? "" : "bg-accent/40"}`}>
                    <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground"><span className="capitalize">{item.category}</span><span aria-hidden="true">·</span><time dateTime={item.created_at}>{formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}</time>{!item.read && <span className="ml-auto size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}</div>
                    <h3 className="break-words text-base font-semibold">{item.title}</h3>
                    <p className="mt-1 break-words text-sm text-muted-foreground">{item.message}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      {href && <Button asChild variant="outline" size="sm"><a href={href} target={href.startsWith("https:") ? "_blank" : undefined} rel="noopener noreferrer" onClick={() => { setOpen(false); if (!item.read) markRead.mutate([item.id]); }}>Open</a></Button>}
                      {item.read ? <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Check className="size-3" /> Read</span> : <Button variant="ghost" size="sm" disabled={markRead.isPending} onClick={() => markRead.mutate([item.id])}><Check /> Mark as read</Button>}
                    </div>
                  </li>;
                })}</ul>}
            </div>
          </>}
      </PopoverContent>
    </Popover>
  );
}
