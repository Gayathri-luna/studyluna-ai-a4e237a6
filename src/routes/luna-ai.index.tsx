import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect } from "react";
import { createThread, loadThreads, upsertThread } from "@/lib/luna-threads";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/luna-ai/")({
  component: LunaIndex,
});

function LunaIndex() {
  const navigate = useNavigate();
  const { loading, user } = useAuth();
  const search = useSearch({ from: "/luna-ai" }) as { topic?: string; q?: string };
  const topic = search.topic;
  const q = search.q;

  useEffect(() => {
    if (loading) return;
    const existing = loadThreads(user?.id ?? null);
    // A topic hand-off from Skills/Roadmaps/Projects always starts a fresh thread.
    const fresh = Boolean(topic || q);
    const target = fresh ? createThread() : (existing[0] ?? createThread());
    if (fresh || !existing[0]) upsertThread(target, user?.id ?? null);
    void navigate({
      to: "/luna-ai/$threadId",
      params: { threadId: target.id },
      search: q ? { q } : topic ? { topic } : {},
      replace: true,
    });
  }, [navigate, loading, user?.id, topic, q]);

  return <p className="text-sm text-muted-foreground">Opening StudyLuna.ai…</p>;
}
