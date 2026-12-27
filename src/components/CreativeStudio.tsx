import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";

type CreativeMode = "presentation" | "slides" | "brainstorm" | "mindmap" | "diagram" | "story";

const MODES: { id: CreativeMode; label: string; description: string; instruction: string }[] = [
  { id: "presentation", label: "Presentation outline", description: "Shape a clear story and sequence for a talk.", instruction: "Create a presentation outline with an opening, a clear central message, logically ordered sections, suggested evidence or examples, and a concise conclusion. Include speaker-note prompts rather than pretending to know facts that were not supplied." },
  { id: "slides", label: "Slide content", description: "Plan concise content for each slide.", instruction: "Draft a slide-by-slide content plan. For each slide provide a short title, a few concise points, a suggested visual, and optional speaker notes. Keep slides uncluttered and distinguish facts that need verification." },
  { id: "brainstorm", label: "Brainstorming", description: "Generate, group and compare possible ideas.", instruction: "Run a structured brainstorming session. Generate varied ideas, group related ones, note useful combinations, and help me choose a realistic next step. Do not assume every idea is feasible; explain trade-offs." },
  { id: "mindmap", label: "Mind map", description: "Break a central topic into connected branches.", instruction: "Create a text-based mind map with one central topic, main branches, and useful sub-branches. Show relationships clearly using indentation and explain any non-obvious connections. Finish with a short list of the most important branches to explore." },
  { id: "diagram", label: "Diagram planner", description: "Plan diagram structure, labels and relationships.", instruction: "Describe a clear diagram plan: its purpose, elements, labels, relationships, direction of flow, and a suggested layout. Use a numbered build sequence so I can draw it in my preferred tool. Do not claim to have rendered an actual diagram." },
  { id: "story", label: "Creative writing", description: "Develop an original story idea, characters or plot.", instruction: "Help me develop an original, age-appropriate creative writing concept. Offer a premise, character motivations, setting details, a plot arc, and a few possible directions. Preserve my creative choices and avoid copying any existing author's distinctive style." },
];

export function CreativeStudio({ initialMode, onBack }: { initialMode: CreativeMode; onBack: () => void }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<CreativeMode>(initialMode);
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("classmates or general audience");
  const [style, setStyle] = useState("clear and engaging");
  const [detail, setDetail] = useState("moderate detail");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = topic.trim();
    if (!subject) return;
    const selected = MODES.find((item) => item.id === mode)!;
    const prompt = "Act as a supportive creativity and communication coach. " + selected.instruction
      + "\n\nMy topic or idea: " + subject
      + "\nIntended audience: " + audience + ".\nPreferred style: " + style + ".\nLevel of detail: " + detail + "."
      + "\n\nUse clear, age-appropriate language. Ask a question if an essential detail is missing, label assumptions, and do not invent statistics, quotations, research findings, or sources. Help me understand and adapt the result rather than presenting it as verified or finished work.";
    void navigate({ to: "/luna-ai", search: { q: prompt } });
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 pb-28 sm:px-6 sm:py-14">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">← Back to all AI tools</button>
      <section className="mt-6 rounded-3xl border border-border bg-card p-6 sm:p-10">
        <span className="inline-flex rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">PRESENTATION & CREATIVITY</span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Creative Studio</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Turn an idea into a presentation plan, slide structure, mind map, diagram brief or original creative concept.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-7">
          <fieldset>
            <legend className="text-sm font-semibold text-foreground">1. Choose a creative workflow</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {MODES.map((item) => (
                <button key={item.id} type="button" aria-pressed={mode === item.id} onClick={() => setMode(item.id)} className={"rounded-xl border p-4 text-left transition-colors " + (mode === item.id ? "border-primary bg-primary/5 ring-1 ring-primary/30" : "border-border bg-background hover:border-primary/40")}>
                  <span className="block font-semibold text-foreground">{item.label}</span>
                  <span className="mt-1 block text-sm leading-5 text-muted-foreground">{item.description}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="creative-topic" className="text-sm font-semibold text-foreground">2. Describe your topic or idea</label>
            <textarea id="creative-topic" required maxLength={1000} rows={4} value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. A short presentation about clean energy, or a mind map for the water cycle…" className="mt-2 w-full resize-y rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15" />
            <p className="mt-1 text-xs text-muted-foreground">{topic.length} / 1,000 characters. Avoid sharing private or identifying information.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="creative-audience" className="text-sm font-semibold text-foreground">3. Intended audience</label>
              <select id="creative-audience" value={audience} onChange={(event) => setAudience(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary">
                <option value="classmates or general audience">Classmates or general audience</option>
                <option value="teacher or lecturer">Teacher or lecturer</option>
                <option value="club or community group">Club or community group</option>
                <option value="workplace or organisation">Workplace or organisation</option>
                <option value="personal project">Personal project</option>
              </select>
            </div>
            <div>
              <label htmlFor="creative-style" className="text-sm font-semibold text-foreground">4. Preferred style</label>
              <select id="creative-style" value={style} onChange={(event) => setStyle(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary">
                <option value="clear and engaging">Clear and engaging</option>
                <option value="formal and informative">Formal and informative</option>
                <option value="friendly and conversational">Friendly and conversational</option>
                <option value="imaginative and playful">Imaginative and playful</option>
                <option value="simple and visual">Simple and visual</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="creative-detail" className="text-sm font-semibold text-foreground">5. Level of detail</label>
            <select id="creative-detail" value={detail} onChange={(event) => setDetail(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary sm:max-w-sm">
              <option value="brief">Brief</option>
              <option value="moderate detail">Moderate detail</option>
              <option value="detailed">Detailed</option>
            </select>
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-muted-foreground">Opens a prepared LunaAI chat. Sign-in and existing usage limits apply.</p>
            <button type="submit" disabled={!topic.trim()} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">Continue with LunaAI →</button>
          </div>
        </form>
      </section>
      <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">Check facts and adapt suggestions to your own purpose. AI-generated ideas are starting points, not verified sources or finished visual files.</p>
    </main>
  );
}
