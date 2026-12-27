import { createFileRoute, Link, Outlet, useNavigate, useParams } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { MessageSquare, Plus, Trash2, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { LunaModelSelector } from "@/components/LunaModelSelector";
import { LUNA_CAPABILITIES, getLunaModel, useLunaModel } from "@/lib/luna-models";
import {
  LUNA_SUBTITLE,

  createThread,
  deleteThread,
  loadThreads,
  upsertThread,
  type LunaThread,
} from "@/lib/luna-threads";

const DESCRIPTION =
  "StudyLuna.ai is a multimodal learning assistant for school, college, university and independent learners — turn questions, images, audio, podcasts and documents into clear explanations, notes and practice.";

export const Route = createFileRoute("/luna-ai")({
  validateSearch: (search: Record<string, unknown>): { topic?: string; q?: string } => {
    const topic = search["topic"];
    const q = search["q"];
    return {
      ...(typeof topic === "string" && topic ? { topic } : {}),
      ...(typeof q === "string" && q ? { q } : {}),
    };
  },


  head: () => ({
    meta: [
      { title: "StudyLuna.ai — AI Learning Assistant" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "StudyLuna.ai — AI Learning Assistant" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LunaLayout,
});

function LunaLayout() {
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as { threadId?: string };
  const [threads, setThreads] = useState<LunaThread[]>([]);
  const [threadOwnerId, setThreadOwnerId] = useState<string | null>(null);
  const { user } = useAuth();
  const { model } = useLunaModel();
  const activeModel = getLunaModel(model);

  const refresh = useCallback(() => {
    const ownerId = user?.id ?? null;
    setThreadOwnerId(ownerId);
    setThreads(loadThreads(ownerId));
  }, [user?.id]);
  const visibleThreads = threadOwnerId === (user?.id ?? null) ? threads : [];

  useEffect(() => {
    refresh();
    const onChange = () => refresh();
    window.addEventListener("luna-threads-changed", onChange);
    return () => window.removeEventListener("luna-threads-changed", onChange);
  }, [refresh]);

  const startNewChat = () => {
    const thread = createThread();
    setThreads(upsertThread(thread, user?.id ?? null));
    void navigate({ to: "/luna-ai/$threadId", params: { threadId: thread.id } });
  };

  const removeThread = (id: string) => {
    const next = deleteThread(id, user?.id ?? null);
    setThreads(next);
    if (params.threadId === id) void navigate({ to: "/luna-ai" });
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="flex items-center gap-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            <Rocket className="h-7 w-7 text-primary" />
            {activeModel.name}
          </h1>
          <LunaModelSelector />
        </div>
        <p className="mt-2 text-muted-foreground">
          {activeModel.tagline} · {LUNA_SUBTITLE}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {LUNA_CAPABILITIES.map((capability) => (
            <span
              key={capability}
              className="rounded-full border border-border bg-card/60 px-3 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              {capability}
            </span>
          ))}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Button className="w-full" onClick={startNewChat}>
            <Plus className="mr-1 h-4 w-4" />
            New chat
          </Button>
          <div className="mt-3 max-h-[50vh] space-y-1 overflow-y-auto rounded-lg border border-border bg-card p-2 lg:max-h-[60vh]">
            {visibleThreads.length === 0 ? (
              <p className="px-2 py-3 text-xs text-muted-foreground">No conversations yet.</p>
            ) : (
              visibleThreads.map((thread) => (
                <div
                  key={thread.id}
                  className={`flex items-center gap-1 rounded-md px-1 ${
                    params.threadId === thread.id ? "bg-accent" : "hover:bg-accent/60"
                  }`}
                >
                  <Link
                    to="/luna-ai/$threadId"
                    params={{ threadId: thread.id }}
                    className="flex min-w-0 flex-1 items-center gap-2 py-2 text-xs text-foreground"
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">{thread.title}</span>
                  </Link>
                  <button
                    type="button"
                    aria-label={`Delete ${thread.title}`}
                    onClick={() => removeThread(thread.id)}
                    className="rounded p-1 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>

        <Outlet />
      </div>
    </div>
  );
}
