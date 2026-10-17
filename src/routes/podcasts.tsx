import { createFileRoute, useRouter } from "@tanstack/react-router";
import { queryOptions, useQueryErrorResetBoundary, useSuspenseQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Headphones, ExternalLink, RefreshCw, Mic, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listPodcasts } from "@/lib/podcasts.functions";
import { podcastUrl } from "@/lib/podcast-url";

const episodesQuery = queryOptions({ queryKey: ["published-podcast-audio"], queryFn: () => listPodcasts(), staleTime: 60_000 });
const TITLE = "CEO Talks & Tech Podcasts | StudyLuna.ai";
const DESCRIPTION = "Listen to real CEO interviews, founder stories, software and robotics podcasts from their official publishers.";

export const Route = createFileRoute("/podcasts")({
  head: () => ({ meta: [
    { title: TITLE }, { name: "description", content: DESCRIPTION },
    { property: "og:title", content: TITLE }, { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(episodesQuery); },
  pendingComponent: () => <div className="mx-auto max-w-4xl p-8" role="status">Loading podcasts…</div>,
  errorComponent: PodcastError,
  component: PodcastsPage,
});

function PodcastError() {
  const router = useRouter();
  const boundary = useQueryErrorResetBoundary();
  return <div className="mx-auto max-w-4xl space-y-4 p-8" role="alert"><h1 className="text-2xl font-bold">Podcasts couldn't load</h1><Button variant="outline" onClick={() => { boundary.reset(); void router.invalidate(); }}><RefreshCw /> Retry</Button></div>;
}

function PodcastsPage() {
  const { data } = useSuspenseQuery(episodesQuery);
  const [category, setCategory] = useState("all");
  const activeAudio = useRef<HTMLAudioElement | null>(null);
  const items = data.filter((item) => category === "all" || item.category === category);
  return <div className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
    <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary"><Headphones className="size-5" /> Listen & learn</div>
    <h1 className="text-4xl font-bold text-foreground">Podcasts</h1>
    <div className="my-8 flex flex-wrap gap-2" role="group" aria-label="Podcast categories">
      {[{ id: "all", label: "All episodes", icon: Headphones }, { id: "career", label: "CEO & founder talks", icon: Mic }, { id: "tech", label: "Tech", icon: Cpu }].map(({ id, label, icon: Icon }) => <Button key={id} variant={category === id ? "default" : "outline"} aria-pressed={category === id} onClick={() => setCategory(id)}><Icon />{label}</Button>)}
    </div>
    {items.length === 0 && <p className="py-10 text-muted-foreground">No episodes available yet.</p>}
    <ul className="grid gap-5 sm:grid-cols-2">
      {items.map((item) => <Episode key={item.id} item={item} onPlay={(audio) => { if (activeAudio.current && activeAudio.current !== audio) activeAudio.current.pause(); activeAudio.current = audio; }} />)}
    </ul>
  </div>;
}

type EpisodeData = Awaited<ReturnType<typeof listPodcasts>>[number];
function Episode({ item, onPlay }: { item: EpisodeData; onPlay: (audio: HTMLAudioElement) => void }) {
  const [failed, setFailed] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const src = podcastUrl(item.audio_url);
  const source = podcastUrl(item.source_url);
  const Icon = item.category === "career" ? Mic : Cpu;
  return <li className="flex min-w-0 flex-col rounded-lg border border-border bg-card p-6 text-card-foreground">
    <div className="mb-5 flex items-center justify-between gap-3"><Icon className="size-8 text-primary" /><span className="text-sm text-muted-foreground">{item.category === "career" ? "CEO & founder talks" : "Tech"}</span></div>
    <p className="text-sm font-medium text-primary">{item.channel_name}</p>
    <h2 className="mt-2 break-words text-xl font-bold">{item.title}</h2>
    <p className="mb-6 mt-3 text-sm text-muted-foreground">{item.description}</p>
    <div className="mt-auto">
      {src ? <audio ref={audio} className="h-14 w-full min-w-0" controls preload="none" src={src} aria-label={`Play ${item.title}`} onPlay={(e) => { setFailed(false); onPlay(e.currentTarget); }} onError={() => setFailed(true)} /> : <p className="text-sm text-muted-foreground">Audio unavailable.</p>}
      {failed && <div className="mt-3 space-y-2" role="alert"><p className="text-sm text-destructive">Audio couldn't load. Retry or listen at the source.</p><Button variant="outline" size="sm" onClick={() => { setFailed(false); audio.current?.load(); }}><RefreshCw /> Retry audio</Button></div>}
      {source && <Button asChild variant="link" size="sm" className="mt-3 px-0"><a href={source} target="_blank" rel="noopener noreferrer">Episode source<ExternalLink /></a></Button>}
    </div>
  </li>;
}