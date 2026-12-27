import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookmarkCheck, Copy, ExternalLink, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSavedOutputs } from "@/lib/saved-study-outputs";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/saved-study")({
  head: () => ({
    meta: [
      { title: "Saved Study Outputs | StudyLuna.ai" },
      { name: "description", content: "Revisit your saved LunaAI study notes, explanations, flashcards and other learning outputs." },
    ],
  }),
  component: SavedStudyPage,
});

function SavedStudyPage() {
  const { user } = useAuth();
  const { outputs, remove } = useSavedOutputs(user?.id ?? null);
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return outputs;
    return outputs.filter((item) =>
      item.title.toLowerCase().includes(term) ||
      item.content.toLowerCase().includes(term) ||
      item.mode.toLowerCase().includes(term),
    );
  }, [outputs, query]);

  async function copyOutput(content: string) {
    try {
      await navigator.clipboard.writeText(content);
      toast.success("Study output copied.");
    } catch {
      toast.error("Could not copy this output in your browser.");
    }
  }

  return (
    <main className="container mx-auto max-w-5xl px-4 py-8 pb-24 sm:py-12">
      <header className="mb-8">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-violet-300">
          <BookmarkCheck className="size-4" /> Your learning library
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Saved study outputs</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Keep useful LunaAI explanations, notes, guides and revision material together so you can return to them later.
        </p>
      </header>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">{outputs.length} saved {outputs.length === 1 ? "output" : "outputs"} for this account on this device</p>
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search saved outputs…" className="pl-9" />
        </div>
      </div>

      {filtered.length ? (
        <div className="grid gap-4">
          {filtered.map((item) => (
            <article key={item.id} className="cosmic-panel rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="rounded-full border border-violet-300/20 bg-violet-300/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-violet-200">{item.mode}</span>
                  <h2 className="mt-3 text-lg font-semibold text-foreground">{item.title}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">Saved {new Date(item.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={() => void copyOutput(item.content)}><Copy className="mr-1.5 size-3.5" /> Copy</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => { remove(item.id); toast.success("Removed from saved study outputs."); }} aria-label={`Remove ${item.title}`}><Trash2 className="size-4" /></Button>
                </div>
              </div>
              <div className="mt-5 max-h-96 overflow-y-auto rounded-xl border border-white/10 bg-black/10 p-4">
                <div className="prose prose-sm max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-foreground prose-li:text-foreground prose-strong:text-foreground">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.content}</ReactMarkdown>
                </div>
              </div>
              <div className="mt-4">
                <Link to="/luna-ai/$threadId" params={{ threadId: item.threadId }} className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-200 hover:text-violet-200">
                  Open original conversation <ExternalLink className="size-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="cosmic-panel rounded-2xl border border-dashed p-8 text-center">
          <BookmarkCheck className="mx-auto size-8 text-violet-300" />
          <h2 className="mt-4 text-lg font-semibold text-foreground">{outputs.length ? "No matching outputs" : "Your study library is ready"}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {outputs.length ? "Try another search term." : "In a LunaAI conversation, use Save on a helpful answer. It will appear here for quick revision."}
          </p>
          <Button asChild className="mt-5 rounded-full"><Link to="/luna-ai">Open LunaAI</Link></Button>
        </div>
      )}
      <p className="mt-6 text-center text-xs text-muted-foreground">Saved outputs are stored separately for each signed-in account in this browser on this device. They are not synced across devices. Sign out on shared devices when you finish.</p>
    </main>
  );
}
