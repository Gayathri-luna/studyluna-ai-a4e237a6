import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, Layers, ListChecks, NotebookPen, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type StudyFormat = "flashcards" | "notes" | "quiz" | "guide";
type StudyLevel = "school" | "college" | "independent";

const FORMATS: { id: StudyFormat; label: string; description: string; icon: typeof Layers }[] = [
  { id: "flashcards", label: "Flashcards", description: "Question-and-answer cards for active recall.", icon: Layers },
  { id: "quiz", label: "Practice quiz", description: "Multiple-choice and short-answer questions with explanations.", icon: ListChecks },
  { id: "notes", label: "Study notes", description: "Organised notes with key terms, examples and a quick recap.", icon: NotebookPen },
  { id: "guide", label: "Study guide", description: "A learning sequence with practice and revision checkpoints.", icon: BookOpen },
];

const PROMPTS: Record<StudyFormat, string> = {
  flashcards: "Create 10 to 15 useful study flashcards. Format each as FRONT and BACK, cover the most important ideas, and keep each answer concise.",
  quiz: "Create a practice quiz with 6 multiple-choice questions, 3 true/false questions and 2 short-answer questions. Put the answer key with brief explanations at the end so I can try the questions first.",
  notes: "Create clear, structured study notes with: Overview, Key Concepts, Important Definitions, Examples, Common Confusions, and Quick Revision.",
  guide: "Create a step-by-step study guide with prerequisites, a sensible learning order, key ideas to understand, short practice activities and a final revision checklist.",
};

export const Route = createFileRoute("/ai-tools/study-kit")({
  validateSearch: (search: Record<string, unknown>): { format?: StudyFormat } => {
    const format = search["format"];
    return {
      ...(format === "flashcards" || format === "notes" || format === "quiz" || format === "guide"
        ? { format }
        : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Study Kit Builder | StudyLuna AI" },
      { name: "description", content: "Create revision flashcards, practice quizzes, study notes and study guides with StudyLuna AI." },
    ],
  }),
  component: StudyKitBuilder,
});

function StudyKitBuilder() {
  const navigate = useNavigate();
  const { format: initialFormat } = Route.useSearch();
  const [format, setFormat] = useState<StudyFormat>(initialFormat ?? "flashcards");
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState<StudyLevel>("school");
  const [material, setMaterial] = useState("");

  useEffect(() => {
    if (initialFormat) setFormat(initialFormat);
  }, [initialFormat]);

  const selected = FORMATS.find((item) => item.id === format)!;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTopic = topic.trim();
    if (!trimmedTopic) return;

    const levelLabel = level === "school"
      ? "school-level learner"
      : level === "college"
        ? "college or university learner"
        : "independent learner";
    const source = material.trim()
      ? `\n\nUse the following student-provided material as the main source. Do not invent details that are not present; clearly flag any missing context.\n\n--- START MATERIAL ---\n${material.trim().slice(0, 12000)}\n--- END MATERIAL ---`
      : "";

    const prompt = `Help me build a ${selected.label.toLowerCase()} for: ${trimmedTopic}.\n\nMy learning level: ${levelLabel}.\n\n${PROMPTS[format]}\n\nTeach for understanding, use age-appropriate language, define unfamiliar terms, and include examples where useful. Do not present uncertain facts as certain. Help me learn and practise rather than write work for me to submit unchanged.${source}`;

    void navigate({ to: "/luna-ai", search: { q: prompt } });
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 pb-24 sm:px-6 sm:py-14">
      <Link to="/ai-tools" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="size-4" /> All AI tools
      </Link>

      <section className="mt-6 rounded-3xl border border-border bg-card p-6 sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
          <Sparkles className="size-4" /> STUDY TOOLKIT
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Build your study kit</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Choose what you want to create, tell LunaAI what you are learning, and add class notes or source text if you have them.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-7">
          <fieldset>
            <legend className="text-sm font-semibold text-foreground">1. Choose a study format</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {FORMATS.map((item) => {
                const Icon = item.icon;
                const active = format === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFormat(item.id)}
                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${active ? "border-primary bg-primary/5 ring-1 ring-primary/30" : "border-border bg-background hover:border-primary/40"}`}
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5" /></span>
                    <span>
                      <span className="block font-semibold text-foreground">{item.label}</span>
                      <span className="mt-1 block text-sm leading-5 text-muted-foreground">{item.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="study-topic" className="text-sm font-semibold text-foreground">2. What topic are you learning?</label>
              <input
                id="study-topic"
                required
                maxLength={160}
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                placeholder="e.g. Photosynthesis, quadratic equations…"
                className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>
            <div>
              <label htmlFor="study-level" className="text-sm font-semibold text-foreground">3. Your learning level</label>
              <select
                id="study-level"
                value={level}
                onChange={(event) => setLevel(event.target.value as StudyLevel)}
                className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              >
                <option value="school">School</option>
                <option value="college">College / university</option>
                <option value="independent">Independent learning</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="study-material" className="text-sm font-semibold text-foreground">4. Add your notes or source text <span className="font-normal text-muted-foreground">(optional)</span></label>
            <Textarea
              id="study-material"
              value={material}
              onChange={(event) => setMaterial(event.target.value.slice(0, 12000))}
              rows={6}
              placeholder="Paste class notes, a lesson excerpt or your own revision material…"
              className="mt-2 resize-y"
            />
            <p className="mt-1 text-xs text-muted-foreground">{material.length.toLocaleString()} / 12,000 characters. Avoid pasting private information.</p>
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-muted-foreground">Selected: {selected.label}. Generation opens a new LunaAI chat; sign-in and existing usage limits apply.</p>
            <Button type="submit" disabled={!topic.trim()} className="sm:min-w-48">
              Create with LunaAI <Sparkles className="ml-2 size-4" />
            </Button>
          </div>
        </form>
      </section>

      <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
        AI-generated material can contain mistakes. Check important facts against your textbook or teacher’s notes.
      </p>
    </main>
  );
}
