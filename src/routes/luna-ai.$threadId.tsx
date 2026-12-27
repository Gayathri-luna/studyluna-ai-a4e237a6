import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Send,
  Plus,
  Video,
  Layers,
  NotebookPen,
  ListChecks,
  Network,
  BookOpen,
  Sparkle,
  Languages,
  Image as ImageIcon,
  Mic,
  Radio,
  FileText,
  X,
  Copy,
  Check,
  RotateCcw,
  Square,
  Eraser,
  Youtube,
  Loader2,
  ShieldCheck,
  BookmarkPlus,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { readLunaModel } from "@/lib/luna-models";
import { extractVideoId, findYouTubeLink, watchUrl } from "@/lib/youtube";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { GuestTrialGate } from "@/components/GuestTrialGate";
import { LunaGreeting } from "@/components/LunaGreeting";

import {
  LEARN_MODES,
  PODCAST_OUTPUTS,
  loadThreads,
  titleFromMessages,
  upsertThread,
  type LunaMode,
  type LunaThread,
  type PodcastOutput,
} from "@/lib/luna-threads";
import { saveStudyOutput } from "@/lib/saved-study-outputs";

export const Route = createFileRoute("/luna-ai/$threadId")({
  component: LunaThreadPage,
});

const IMAGE_TYPES = "image/png,image/jpeg,image/jpg,image/webp,image/gif";
const AUDIO_TYPES = "audio/mpeg,audio/mp3,audio/wav,audio/x-wav";
const DOC_TYPES = "application/pdf,text/plain,text/markdown,text/csv";
const MAX_FILE_MB = 20;
const SUPPORTED_UPLOAD_TYPES = new Set([
  ...IMAGE_TYPES.split(","),
  ...AUDIO_TYPES.split(","),
  ...DOC_TYPES.split(","),
]);

const SUGGESTIONS = [
  "Explain a tough concept from my subject with a worked example",
  "Upload a photo of a problem or diagram and I'll explain it",
  "Turn my lecture recording into revision notes",
  "Give me a step-by-step mini project for my branch",
];

const PODCAST_PROMPTS: Record<PodcastOutput, string> = {
  short: "Give a short summary (under 150 words) of this audio.",
  detailed:
    "Give a detailed structured summary of this audio: topic, sections covered, and explanations of the difficult parts.",
  takeaways: "List the key takeaways from this audio as bullets, most important first.",
  terms: "Extract the important technical terms from this audio and define each in one line.",
  questions:
    "Generate 10 exam-style questions from this audio (mix conceptual and numerical) with brief answers.",
  flashcards: "Create flashcards from this audio as a markdown table with Question | Answer columns.",
};

type CreateKind = "flashcards" | "notes" | "quiz" | "mindmap" | "guide";

const CREATE_PROMPTS: Record<CreateKind, string> = {
  flashcards:
    "Create study flashcards on this topic. Use the format:\n\nFRONT: question or term\n\nBACK: answer or definition\n\nFocus on important concepts, definitions, formulas and common exam questions. Leave a blank line between cards.",
  notes:
    "Create clean study notes on this topic with these sections, each on its own lines: Topic, Key Concepts, Important Definitions, Formulas, Examples, Important Points, Quick Revision. Keep it concise but complete.",
  quiz:
    "Create a quiz on this topic: 5 MCQs (with options A–D), 3 true/false and 2 short-answer questions. Put all answers with short explanations at the end under 'Answers'.",
  mindmap:
    "Create a text mind map of this topic: the central idea, main branches, and sub-points nested with indented bullets. Keep it easy to redraw by hand.",
  guide:
    "Create a study guide for this topic: what to learn first, the concept order, key formulas, practice suggestions, and a short revision checklist.",
};


type Attachment = { id: string; file: File; url: string };

type MediaItem = {
  id: string;
  kind: "image" | "audio";
  prompt: string;
  status: "loading" | "done" | "error";
  url?: string;
  error?: string;
};

/**
 * The backend already maps every failure to a friendly sentence, so prefer its
 * text and only fall back for transport-level failures it never reached.
 */
function friendlyError(error: unknown): string {
  const raw = (error instanceof Error ? error.message : String(error ?? "")).trim();
  if (!raw || /^(error|failed to fetch|load failed)$/i.test(raw)) {
    return "Could not reach StudyLuna.ai. Check your connection and try again.";
  }
  if (/<\/?[a-z]/i.test(raw) || raw.length > 220) {
    return "StudyLuna.ai could not respond. Please try again.";
  }
  return raw;
}


function MessageMarkdown({ text }: { text: string }) {
  return (
    <div className="prose prose-sm max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-foreground prose-li:text-foreground prose-strong:text-foreground prose-code:text-primary">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => {
            const url = String(href ?? "");
            const internal = url.startsWith("/");

            let youtubeVideoId: string | null = null;
            try {
              const parsed = new URL(url);
              if (parsed.hostname === "www.youtube.com" && parsed.pathname === "/watch") {
                youtubeVideoId = parsed.searchParams.get("v");
              }
            } catch {
              // ReactMarkdown can also render relative links; those are handled below.
            }

            if (youtubeVideoId) {
              return (
                <span className="my-3 flex w-full max-w-xl flex-col gap-3 rounded-lg border border-border bg-background p-3 sm:flex-row">
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block shrink-0"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${youtubeVideoId}/mqdefault.jpg`}
                      alt={`${String(children)} YouTube thumbnail`}
                      loading="lazy"
                      className="aspect-video w-full rounded-md object-cover sm:w-40"
                    />
                  </a>
                  <span className="flex min-w-0 flex-1 flex-col items-start justify-between gap-3">
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-foreground no-underline hover:text-primary hover:underline"
                    >
                      {children}
                    </a>
                    <Button asChild size="sm" variant="outline" className="not-prose">
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        <Youtube className="h-4 w-4" />
                        Watch on YouTube
                      </a>
                    </Button>
                  </span>
                </span>
              );
            }

            return (
              <a
                href={url}
                {...(internal ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                className="font-medium text-primary underline underline-offset-2 hover:opacity-80"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label="Copy response"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function LunaThreadPage() {
  const { threadId } = Route.useParams();
  const { topic, q } = useSearch({ from: "/luna-ai" }) as { topic?: string; q?: string };
  const { user } = useAuth();
  const stored = useMemo<LunaThread | undefined>(
    () => loadThreads(user?.id ?? null).find((t) => t.id === threadId),
    [threadId, user?.id],
  );

  return (
    <ChatWindow
      key={`${user?.id ?? "signed-out"}:${threadId}`}
      threadId={threadId}
      initialMessages={stored?.messages ?? []}
      initialMode={stored?.mode ?? "learn"}
      initialInput={
        q ? q : topic ? `Explain ${topic} to me in simple terms, and how I should learn it.` : ""
      }
      autoSend={Boolean(q) && (stored?.messages ?? []).length === 0}
    />
  );
}

function ChatWindow({
  threadId,
  initialMessages,
  initialMode,
  initialInput,
  autoSend = false,
}: {
  threadId: string;
  initialMessages: LunaThread["messages"];
  initialMode: LunaMode;
  initialInput: string;
  autoSend?: boolean;
}) {
  const [mode, setMode] = useState<LunaMode>(initialMode);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        prepareSendMessagesRequest: async ({ messages }) => {
          const { data } = await supabase.auth.getSession();
          const token = data.session?.access_token;
          return {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            body: { messages, mode: modeRef.current, model: readLunaModel() },
          };
        },
      }),
    [],
  );

  const [input, setInput] = useState(initialInput);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [podcastOpen, setPodcastOpen] = useState(false);
  const [youtubeOpen, setYoutubeOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [youtubePaste, setYoutubePaste] = useState("");
  const [youtubeLoading, setYoutubeLoading] = useState(false);
  const [youtubeNeedsPaste, setYoutubeNeedsPaste] = useState(false);
  const [lastPrompt, setLastPrompt] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const podcastInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [errorText, setErrorText] = useState<string | null>(null);
  const sendingRef = useRef(false);

  const { user, loading: authLoading } = useAuth();
  const isGuest = !authLoading && !user;

  /** Prevents any chat request until the caller has a verified app session. */
  const allowGuestMessage = () => {
    if (authLoading) return false;
    if (user) return true;
    setErrorText("Sign in or create a free account to chat with StudyLuna.ai.");
    return false;
  };
  const [media, setMedia] = useState<MediaItem[]>([]);

  const patchMedia = (id: string, patch: Partial<MediaItem>) =>
    setMedia((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  const authHeaders = async (): Promise<Record<string, string>> => {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  /** Calls the generation route and always resolves the card into done or error. */
  const generateMedia = async (kind: "image" | "audio", prompt: string) => {
    const trimmed = prompt.trim();
    if (!trimmed) {
      toast.error(
        kind === "image"
          ? "Image generation is unavailable until paid subscriptions can be verified."
          : "Type or generate a script first, then press Generate audio.",
      );
      return;
    }

    const id = `${kind}-${Date.now()}-${Math.random()}`;
    setMedia((prev) => [...prev, { id, kind, prompt: trimmed, status: "loading" }]);

    try {
      const response = await fetch(kind === "image" ? "/api/generate-image" : "/api/generate-audio", {
        method: "POST",
        headers: await authHeaders(),
        body: JSON.stringify(kind === "image" ? { prompt: trimmed } : { script: trimmed }),
      });

      if (!response.ok) {
        const fallbackMessage =
          kind === "image"
            ? "Image generation is unavailable until paid subscriptions can be verified."
            : "Audio generation failed. Please retry.";
        const message =
          (await response.text().catch(() => "")).trim() ||
          fallbackMessage;
        patchMedia(id, { status: "error", error: message.slice(0, 220) });
        toast.error(message.slice(0, 220));
        return;
      }

      if (kind === "image") {
        const payload = (await response.json()) as { image?: string };
        if (!payload.image) throw new Error("No image returned.");
        patchMedia(id, { status: "done", url: payload.image });
      } else {
        const blob = await response.blob();
        patchMedia(id, { status: "done", url: URL.createObjectURL(blob) });
      }
    } catch (error) {
      const message = friendlyError(error);
      patchMedia(id, { status: "error", error: message });
      toast.error(message);
    }
  };

  const { messages, sendMessage, status, stop, setMessages } = useChat({
    id: threadId,
    messages: initialMessages,
    transport,
    onError: (error) => {
      sendingRef.current = false;
      const message = friendlyError(error);
      setErrorText(message);
      toast.error(message);
    },
    onFinish: () => {
      sendingRef.current = false;
      setErrorText(null);
    },
  });

  const lastAssistantText = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const message = messages[i]!;
      if (message.role !== "assistant") continue;
      const text = message.parts.map((p) => (p.type === "text" ? p.text : "")).join("").trim();
      if (text) return text;
    }
    return "";
  }, [messages]);

  const isLoading = status === "submitted" || status === "streaming";

  // Never leave the UI stuck on "Thinking…" if the stream ends abnormally.
  useEffect(() => {
    if (!isLoading) sendingRef.current = false;
  }, [isLoading]);


  useEffect(() => {
    textareaRef.current?.focus();
  }, [threadId]);

  useEffect(() => {
    if (!isLoading) textareaRef.current?.focus();
  }, [isLoading]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, status]);

  // Persist the thread whenever the conversation settles.
  useEffect(() => {
    if (isLoading) return;
    const existing = loadThreads(user?.id ?? null).find((t) => t.id === threadId);
    if (!existing && messages.length === 0) return;
    upsertThread({
      id: threadId,
      title: titleFromMessages(messages, existing?.title ?? "New chat"),
      updatedAt: Date.now(),
      mode,
      messages,
    }, user?.id ?? null);
    window.dispatchEvent(new Event("luna-threads-changed"));
  }, [messages, isLoading, threadId, mode, user?.id]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next: Attachment[] = [];
    for (const file of Array.from(list)) {
      const mediaType = file.type.toLowerCase();
      if (!SUPPORTED_UPLOAD_TYPES.has(mediaType)) {
        toast.error(`${file.name} is not a supported file type. Use an image, mp3/wav audio, PDF or text document.`);
        continue;
      }
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        toast.error(`${file.name} is larger than ${MAX_FILE_MB}MB.`);
        continue;
      }
      next.push({
        id: `${file.name}-${file.lastModified}-${Math.random()}`,
        file,
        url: URL.createObjectURL(file),
      });
    }
    if (next.length) setAttachments((prev) => [...prev, ...next]);
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const target = prev.find((a) => a.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((a) => a.id !== id);
    });
  };

  const submit = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed && attachments.length === 0) return;
    // Guards rapid double clicks / Enter presses before React flushes status.
    if (isLoading || sendingRef.current) return;
    if (!allowGuestMessage()) return;
    sendingRef.current = true;
    setErrorText(null);

    try {
      const textFiles = attachments.filter(
        (a) => a.file.type.startsWith("text/") || a.file.name.endsWith(".md"),
      );
      const binaryFiles = attachments.filter((a) => !textFiles.includes(a));

      let prompt =
        trimmed ||
        (binaryFiles.some((a) => a.file.type.startsWith("audio"))
          ? "Summarise this audio: key points, difficult parts explained, and revision notes."
          : "Analyse this attachment and explain it clearly, step by step.");

      for (const doc of textFiles) {
        const content = await doc.file.text();
        prompt += `\n\n--- Document: ${doc.file.name} ---\n${content.slice(0, 20000)}`;
      }

      const dataTransfer = new DataTransfer();
      binaryFiles.forEach((a) => dataTransfer.items.add(a.file));

      setInput("");
      setLastPrompt(prompt);
      void sendMessage(
        binaryFiles.length ? { text: prompt, files: dataTransfer.files } : { text: prompt },
      );
      attachments.forEach((a) => URL.revokeObjectURL(a.url));
      setAttachments([]);
      setPodcastOpen(false);
    } catch (error) {
      sendingRef.current = false;
      const message = friendlyError(error);
      setErrorText(message);
      toast.error(message);
    }
  };

  // Sends a question that arrived from the home-page search bar, exactly once.
  const autoSentRef = useRef(false);
  useEffect(() => {
    if (!autoSend || autoSentRef.current || authLoading) return;
    if (!initialInput.trim() || messages.length > 0) return;
    autoSentRef.current = true;
    void submit(initialInput);
  }, [autoSend, authLoading, initialInput, messages.length]);

  /** Sends a YouTube video to StudyLuna.ai, using its captions when available. */
  const submitYouTube = async (rawUrl: string, pasted?: string, questionOverride?: string) => {
    const videoId = extractVideoId(rawUrl);
    if (!videoId) {
      toast.error("Paste a valid YouTube link (youtube.com/watch?v=… or youtu.be/…).");
      return;
    }
    const link = watchUrl(videoId);
    const question = (questionOverride ?? input).trim();

    if (pasted?.trim()) {
      setYoutubeOpen(false);
      setYoutubeNeedsPaste(false);
      setYoutubeUrl("");
      setYoutubePaste("");
      await submit(
        `${question || "Explain this YouTube video and turn it into revision notes."}\n\nYouTube video: ${link}\n\n--- Transcript (pasted by the student) ---\n${pasted.trim().slice(0, 40000)}`,
      );
      return;
    }

    setYoutubeLoading(true);
    try {
      const response = await fetch("/api/youtube-transcript", {
        method: "POST",
        headers: await authHeaders(),
        body: JSON.stringify({ url: link }),
      });
      if (!response.ok) {
        const message = (await response.text().catch(() => "")).trim();
        toast.error(message.slice(0, 200) || "Could not read that video.");
        setYoutubeNeedsPaste(true);
        return;
      }
      const payload = (await response.json()) as {
        title?: string | null;
        transcript?: string | null;
        reason?: string;
      };

      if (!payload.transcript) {
        setYoutubeNeedsPaste(true);
        toast.error(
          `${payload.reason ?? "No transcript found."} You can paste the transcript manually below.`,
        );
        return;
      }

      setYoutubeOpen(false);
      setYoutubeNeedsPaste(false);
      setYoutubeUrl("");
      await submit(
        `${question || "Explain this YouTube video and turn it into revision notes."}\n\nYouTube video: ${link}${
          payload.title ? `\nTitle: ${payload.title}` : ""
        }\n\n--- Transcript ---\n${payload.transcript}`,
      );
    } catch (error) {
      toast.error(friendlyError(error));
      setYoutubeNeedsPaste(true);
    } finally {
      setYoutubeLoading(false);
    }
  };

  /** Routes a typed YouTube link through the transcript flow automatically. */
  const handleSend = (text: string) => {
    const link = attachments.length === 0 ? findYouTubeLink(text) : null;
    if (link) {
      const question = text.replace(link, "").trim();
      setInput("");
      void submitYouTube(link, undefined, question);
      return;
    }
    void submit(text);
  };


  const runPodcast = (output: PodcastOutput) => {
    if (!attachments.some((a) => a.file.type.startsWith("audio/"))) {
      toast.error("Upload a podcast/audio file (mp3 or wav) first.");
      return;
    }
    void submit(
      `${PODCAST_PROMPTS[output]}\n\nAlso give the flow: transcript gist → summary → key points → important concepts → questions → revision notes.`,
    );
  };

  const clearChat = () => {
    stop();
    sendingRef.current = false;
    setMessages([]);
    setInput("");
    setErrorText(null);
    setAttachments([]);
    upsertThread({ id: threadId, title: "New chat", updatedAt: Date.now(), mode, messages: [] }, user?.id ?? null);
    window.dispatchEvent(new Event("luna-threads-changed"));
    textareaRef.current?.focus();
  };

  const regenerate = () => {
    if (!lastPrompt || isLoading || sendingRef.current) return;
    if (!allowGuestMessage()) return;
    sendingRef.current = true;
    setErrorText(null);
    void sendMessage({ text: lastPrompt });
  };

  /** Creation shortcuts from the + menu; uses the typed topic or the last answer. */
  const runCreate = (kind: CreateKind) => {
    const topicText = input.trim() || lastAssistantText;
    if (!topicText && attachments.length === 0) {
      toast.error("Type a topic (or attach a file) first, then pick what Luna should create.");
      return;
    }
    void submit(`${CREATE_PROMPTS[kind]}\n\nTopic / content:\n${topicText}`);
  };

  /** Follow-up actions on an answer. */
  const followUp = (instruction: string) => {
    if (isLoading || sendingRef.current) return;
    void submit(instruction);
  };


  return (
    <section className="flex min-h-[70vh] flex-col">
      <LunaGreeting />
      <div className="mt-4 flex flex-wrap items-center gap-2">

        {LEARN_MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            title={item.hint}
            onClick={() => setMode(item.id)}
            className={`rounded-full border px-3 py-1.5 text-xs transition-all duration-200 hover:scale-[1.04] active:scale-95 motion-reduce:hover:scale-100 ${
              mode === item.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            {item.label} Mode
          </button>
        ))}
        <button
          type="button"
          disabled
          title="Image generation is unavailable until paid subscriptions can be verified."
          aria-label="Generate image unavailable until paid access is active"
          className="ml-auto inline-flex cursor-not-allowed items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground opacity-60"
        >
          <ImageIcon className="h-3 w-3" />
          Generate image unavailable
        </button>
        <button
          type="button"
          onClick={() => void generateMedia("audio", input.trim() || lastAssistantText)}
          className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Radio className="h-3 w-3" />
          Generate audio
        </button>
        <button
          type="button"
          onClick={clearChat}
          className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Eraser className="h-3 w-3" />
          Clear chat
        </button>
      </div>

      <div
        ref={scrollRef}
        className="mt-4 flex-1 space-y-5 overflow-y-auto rounded-xl border border-border bg-muted/30 p-4"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-10 text-center">
            <p className="text-sm text-muted-foreground">
              Ask a question, or upload a photo, recording, podcast or document.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void submit(suggestion)}
                  className="rounded-full border border-border bg-background px-4 py-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message) => {
            const isUser = message.role === "user";
            const text = message.parts
              .map((part) => (part.type === "text" ? part.text : ""))
              .join("");
            const files = message.parts.filter(
              (part): part is Extract<typeof part, { type: "file" }> => part.type === "file",
            );

            if (isUser) {
              return (
                <div key={message.id} className="flex justify-end">
                  <div className="max-w-[85%] space-y-2">
                    {files.length > 0 && (
                      <div className="flex flex-wrap justify-end gap-2">
                        {files.map((file, index) =>
                          file.mediaType?.startsWith("image/") ? (
                            <img
                              key={index}
                              src={file.url}
                              alt={file.filename ?? "Uploaded image"}
                              className="h-28 w-28 rounded-lg border border-border object-cover"
                            />
                          ) : file.mediaType?.startsWith("audio/") ? (
                            <audio
                              key={index}
                              controls
                              src={file.url}
                              className="w-56 rounded-lg border border-border"
                            />
                          ) : (
                            <span
                              key={index}
                              className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-2 text-xs text-muted-foreground"
                            >
                              <FileText className="h-3 w-3" />
                              {file.filename ?? "Attachment"}
                            </span>
                          ),
                        )}
                      </div>
                    )}
                    {text && (
                      <div className="whitespace-pre-wrap rounded-lg bg-primary px-4 py-3 text-sm text-primary-foreground">
                        {text}
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            return (
              <div key={message.id} className="space-y-1">
                <MessageMarkdown text={text} />
                {text && !isLoading && (
                  <div className="flex flex-wrap items-center gap-1">
                    <CopyButton text={text} />
                    <button
                      type="button"
                      onClick={() => {
                        const conversation = loadThreads(user?.id ?? null).find((thread) => thread.id === threadId);
                        if (!user) {
                          toast.error("Sign in to save study outputs to your account.");
                          return;
                        }
                        saveStudyOutput({
                          id: threadId + ":" + message.id,
                          threadId,
                          title: (text.split(String.fromCharCode(10)).find((line) => line.trim()) ?? conversation?.title ?? "Study output").replace(/^#+\s*/, "").slice(0, 90),
                          content: text,
                          mode,
                        }, user.id);
                        toast.success("Saved to your study library.");
                      }}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <BookmarkPlus className="h-3 w-3" />
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={regenerate}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Regenerate
                    </button>
                    <button
                      type="button"
                      onClick={() => followUp("Give that same answer much shorter — only the essentials.")}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <Sparkle className="h-3 w-3" />
                      Shorter
                    </button>
                    <button
                      type="button"
                      onClick={() => followUp("Explain that again in the simplest way, with an easy example.")}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <BookOpen className="h-3 w-3" />
                      Explain simpler
                    </button>
                    <button
                      type="button"
                      onClick={() => followUp("Translate that answer into my language (Telugu + English if I mixed them).")}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <Languages className="h-3 w-3" />
                      Translate
                    </button>
                    <button
                      type="button"
                      onClick={() => followUp(CREATE_PROMPTS.flashcards + "\n\nUse the answer above as the content.")}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <Layers className="h-3 w-3" />
                      Flashcards
                    </button>
                    <button
                      type="button"
                      onClick={() => followUp(CREATE_PROMPTS.quiz + "\n\nUse the answer above as the content.")}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <ListChecks className="h-3 w-3" />
                      Quiz
                    </button>
                    <button
                      type="button"
                      onClick={() => followUp(CREATE_PROMPTS.notes + "\n\nUse the answer above as the content.")}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <NotebookPen className="h-3 w-3" />
                      Notes
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}

        {status === "submitted" && (
          <p className="animate-pulse text-sm text-muted-foreground">StudyLuna.ai is thinking…</p>
        )}

        {media.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-border bg-background p-3 text-sm"
          >
            <p className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
              {item.kind === "image" ? (
                <ImageIcon className="h-3.5 w-3.5 text-primary" />
              ) : (
                <Radio className="h-3.5 w-3.5 text-primary" />
              )}
              <span className="line-clamp-1">{item.prompt}</span>
            </p>

            {item.status === "loading" && (
              <p className="animate-pulse text-xs text-muted-foreground">
                {item.kind === "image" ? "Generating image…" : "Generating audio…"}
              </p>
            )}

            {item.status === "done" && item.kind === "image" && item.url && (
              <img
                src={item.url}
                alt={item.prompt}
                className="max-h-80 w-full rounded-lg border border-border object-contain"
              />
            )}

            {item.status === "done" && item.kind === "audio" && item.url && (
              <audio controls src={item.url} className="w-full" />
            )}

            {item.status === "error" && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-destructive">
                <span className="flex-1">{item.error}</span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setMedia((prev) => prev.filter((m) => m.id !== item.id));
                    void generateMedia(item.kind, item.prompt);
                  }}
                >
                  <RotateCcw className="mr-1 h-3 w-3" />
                  Retry
                </Button>
              </div>
            )}
          </div>
        ))}

        {errorText && !isLoading && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-foreground"
          >
            <span className="flex-1">{errorText}</span>
            {lastPrompt && (
              <Button type="button" size="sm" variant="outline" onClick={regenerate}>
                <RotateCcw className="mr-1 h-3 w-3" />
                Retry
              </Button>
            )}
            <button
              type="button"
              aria-label="Dismiss error"
              onClick={() => setErrorText(null)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {podcastOpen && (
        <div className="mt-3 rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-semibold text-foreground">🎙️ Podcast learning</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Upload an mp3/wav episode, then pick what StudyLuna.ai should produce.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => podcastInputRef.current?.click()}
          >
            <Radio className="mr-1 h-4 w-4" />
            Choose podcast file
          </Button>
          <div className="mt-3 flex flex-wrap gap-2">
            {PODCAST_OUTPUTS.map((output) => (
              <button
                key={output.id}
                type="button"
                onClick={() => runPodcast(output.id)}
                className="rounded-full border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {output.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {attachments.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="relative flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground"
            >
              {attachment.file.type.startsWith("image/") ? (
                <img
                  src={attachment.url}
                  alt={attachment.file.name}
                  className="h-8 w-8 rounded object-cover"
                />
              ) : attachment.file.type.startsWith("audio/") ? (
                <Mic className="h-4 w-4 text-primary" />
              ) : (
                <FileText className="h-4 w-4 text-primary" />
              )}
              <span className="max-w-[10rem] truncate">{attachment.file.name}</span>
              <button
                type="button"
                aria-label={`Remove ${attachment.file.name}`}
                onClick={() => removeAttachment(attachment.id)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {youtubeOpen && (
        <div className="mt-3 rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-medium text-foreground">Learn from a YouTube video</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Paste a video link and StudyLuna.ai will read its captions, then explain and summarise it.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="url"
              value={youtubeUrl}
              onChange={(event) => setYoutubeUrl(event.target.value)}
              placeholder="https://www.youtube.com/watch?v=…"
              className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button
              type="button"
              size="sm"
              disabled={youtubeLoading || isLoading}
              onClick={() => void submitYouTube(youtubeUrl)}
            >
              {youtubeLoading ? (
                <Loader2 className="mr-1 h-4 w-4 animate-spin" />
              ) : (
                <Youtube className="mr-1 h-4 w-4" />
              )}
              {youtubeLoading ? "Reading captions…" : "Use video"}
            </Button>
          </div>
          {youtubeNeedsPaste && (
            <div className="mt-3">
              <p className="text-xs text-muted-foreground">
                Captions were not available. Open the video, copy its transcript, and paste it here.
              </p>
              <Textarea
                value={youtubePaste}
                onChange={(event) => setYoutubePaste(event.target.value)}
                rows={4}
                placeholder="Paste the transcript here…"
                className="mt-2 resize-none"
              />
              <Button
                type="button"
                size="sm"
                className="mt-2"
                disabled={!youtubePaste.trim() || isLoading}
                onClick={() => void submitYouTube(youtubeUrl, youtubePaste)}
              >
                Use pasted transcript
              </Button>
            </div>
          )}
        </div>
      )}

      {isGuest && <GuestTrialGate />}

      <form
        className="mt-3 flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          handleSend(input);
        }}
      >
        <input
          ref={imageInputRef}
          type="file"
          accept={IMAGE_TYPES}
          multiple
          hidden
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <input
          ref={audioInputRef}
          type="file"
          accept={AUDIO_TYPES}
          hidden
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <input
          ref={podcastInputRef}
          type="file"
          accept={AUDIO_TYPES}
          hidden
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept={`${IMAGE_TYPES},${AUDIO_TYPES},${DOC_TYPES}`}
          multiple
          hidden
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" size="icon" variant="outline" aria-label="Create or upload">
              <Plus className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64 rounded-xl p-1.5">
            <DropdownMenuLabel className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Create
            </DropdownMenuLabel>
            <DropdownMenuItem
              disabled
              title="Image generation is unavailable until paid subscriptions can be verified."
              className="gap-2 rounded-lg py-2"
            >
              <ImageIcon className="h-4 w-4 text-primary" /> Generate Image (Unavailable)
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2 rounded-lg py-2" onSelect={() => runCreate("flashcards")}>
              <Layers className="h-4 w-4 text-primary" /> Create Flashcards
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2 rounded-lg py-2" onSelect={() => runCreate("notes")}>
              <NotebookPen className="h-4 w-4 text-primary" /> Create Notes
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2 rounded-lg py-2" onSelect={() => runCreate("quiz")}>
              <ListChecks className="h-4 w-4 text-primary" /> Create Quiz
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2 rounded-lg py-2" onSelect={() => runCreate("mindmap")}>
              <Network className="h-4 w-4 text-primary" /> Create Mind Map
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2 rounded-lg py-2" onSelect={() => runCreate("guide")}>
              <BookOpen className="h-4 w-4 text-primary" /> Create Study Guide
            </DropdownMenuItem>
            <DropdownMenuItem
              className="gap-2 rounded-lg py-2"
              onSelect={() =>
                toast.info("Video generation is not available in Luna yet — it is coming soon.")
              }
            >
              <Video className="h-4 w-4 text-muted-foreground" /> Generate Video
              <span className="ml-auto text-[10px] text-muted-foreground">Soon</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Upload
            </DropdownMenuLabel>
            <DropdownMenuItem
              className="gap-2 rounded-lg py-2"
              onSelect={() => imageInputRef.current?.click()}
            >
              <ImageIcon className="h-4 w-4 text-primary" /> Image or Screenshot
            </DropdownMenuItem>
            <DropdownMenuItem
              className="gap-2 rounded-lg py-2"
              onSelect={() => fileInputRef.current?.click()}
            >
              <FileText className="h-4 w-4 text-primary" /> PDF or Document
            </DropdownMenuItem>
            <DropdownMenuItem
              className="gap-2 rounded-lg py-2"
              onSelect={() => audioInputRef.current?.click()}
            >
              <Mic className="h-4 w-4 text-primary" /> Audio or Podcast
            </DropdownMenuItem>
            <DropdownMenuItem
              className="gap-2 rounded-lg py-2"
              onSelect={() => void generateMedia("audio", input.trim() || lastAssistantText)}
            >
              <Radio className="h-4 w-4 text-primary" /> Generate Audio
            </DropdownMenuItem>
            <DropdownMenuItem
              className="gap-2 rounded-lg py-2"
              onSelect={() => setYoutubeOpen(true)}
            >
              <Youtube className="h-4 w-4 text-primary" /> Learn from YouTube
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>


        <Textarea
          ref={textareaRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              handleSend(input);
            }
          }}
          placeholder="Ask anything, paste a YouTube link, or attach a photo, recording or document…"
          rows={2}
          className="resize-none"
        />

        {isLoading ? (
          <Button type="button" size="icon" variant="outline" onClick={() => stop()}>
            <Square className="h-4 w-4" />
            <span className="sr-only">Stop</span>
          </Button>
        ) : (
          <Button type="submit" size="icon" disabled={!input.trim() && attachments.length === 0}>
            <Send className="h-4 w-4" />
            <span className="sr-only">Send</span>
          </Button>
        )}
      </form>
      <p className="mt-2 text-center text-[11px] text-muted-foreground">
        Images, mp3/wav audio, PDF and text files up to {MAX_FILE_MB}MB. Enter to send, Shift+Enter
        for a new line.
      </p>
      <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
        <ShieldCheck className="h-3 w-3 text-primary" />
        Your privacy matters to Luna — chats stay on this device and uploads are used only for the
        task you asked for. AI can make mistakes, so verify important information.
      </p>
    </section>
  );
}
