import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";

type ResearchMode = "question" | "scope" | "strategy" | "evaluate" | "review" | "proposal";

const MODES: { id: ResearchMode; label: string; description: string; instruction: string }[] = [
  { id: "question", label: "Research question", description: "Turn an area of interest into a focused, answerable question.", instruction: "Help me develop a focused, researchable question. Suggest a few alternatives, explain their scope, and identify key concepts and terms to define." },
  { id: "scope", label: "Topic & scope", description: "Set boundaries, objectives and manageable subtopics.", instruction: "Help me narrow this topic to a manageable scope. Identify possible objectives, boundaries, key concepts, and useful subquestions. Explain what may be outside the scope." },
  { id: "strategy", label: "Search strategy", description: "Plan keywords, synonyms and places to look for credible sources.", instruction: "Create a research search plan: core keywords, synonyms, phrase searches, combinations, inclusion and exclusion criteria, and suitable kinds of sources or databases to consult. Do not claim to have searched databases." },
  { id: "evaluate", label: "Source evaluation", description: "Assess credibility, relevance, evidence and limitations of sources you provide.", instruction: "Act as a source-evaluation tutor. Ask me to share source details, excerpts, or links in this chat. Evaluate authority, evidence, currency, relevance, methods, possible bias, and limitations. Distinguish what the source says from your assessment." },
  { id: "review", label: "Literature review plan", description: "Organise sources into themes and build a synthesis outline.", instruction: "Help me plan a literature review. Ask me to provide the sources or notes I have. Group them into themes, identify agreements and disagreements, note gaps cautiously, and create a synthesis outline. Never invent papers, authors, findings, or citations." },
  { id: "proposal", label: "Research proposal", description: "Structure aims, rationale, methods and ethical considerations.", instruction: "Help me outline a research proposal with background, rationale, aim, research questions, suitable methods, limitations, timeline, and ethical considerations. Explain choices and flag where teacher or supervisor approval may be needed. Do not fabricate data or results." },
];

export function ResearchStudio({ initialMode, onBack }: { initialMode: ResearchMode; onBack: () => void }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<ResearchMode>(initialMode);
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("school");
  const [subject, setSubject] = useState("general");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = topic.trim();
    if (!trimmed) return;
    const selected = MODES.find((item) => item.id === mode)!;
    const prompt = "Act as a supportive research-skills tutor. " + selected.instruction
      + "\n\nMy topic or research interest: " + trimmed
      + "\nSubject area: " + subject + ".\nLearning level: " + level + "."
      + "\n\nTeach me the process rather than doing assessed work for me. Be transparent about uncertainty. Never invent sources, quotations, statistics, DOIs, URLs, or citations. If evidence is needed, tell me what to look for and ask me to share sources. Separate established facts, interpretations, and suggestions. Remind me to verify important claims with credible original sources.";
    void navigate({ to: "/luna-ai", search: { q: prompt } });
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 pb-28 sm:px-6 sm:py-14">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">← Back to all AI tools</button>
      <section className="mt-6 rounded-3xl border border-border bg-card p-6 sm:p-10">
        <span className="inline-flex rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">RESEARCH & DISCOVERY</span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Research Studio</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Build research skills step by step: refine a question, plan a search, evaluate sources and organise your findings.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-7">
          <fieldset>
            <legend className="text-sm font-semibold text-foreground">1. Choose a research task</legend>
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
            <label htmlFor="research-topic" className="text-sm font-semibold text-foreground">2. What are you researching?</label>
            <textarea id="research-topic" required maxLength={1000} rows={4} value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. How urban green spaces affect local biodiversity…" className="mt-2 w-full resize-y rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15" />
            <p className="mt-1 text-xs text-muted-foreground">{topic.length} / 1,000 characters. Avoid entering private or identifying information.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="research-subject" className="text-sm font-semibold text-foreground">3. Subject area</label>
              <select id="research-subject" value={subject} onChange={(event) => setSubject(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary">
                <option value="general">General / interdisciplinary</option>
                <option value="science and technology">Science & technology</option>
                <option value="humanities and languages">Humanities & languages</option>
                <option value="social sciences">Social sciences</option>
                <option value="business and economics">Business & economics</option>
                <option value="engineering">Engineering</option>
                <option value="environment and health">Environment & health</option>
              </select>
            </div>
            <div>
              <label htmlFor="research-level" className="text-sm font-semibold text-foreground">4. Learning level</label>
              <select id="research-level" value={level} onChange={(event) => setLevel(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary">
                <option value="school">School</option>
                <option value="college or university">College / university</option>
                <option value="independent learning">Independent learning</option>
              </select>
            </div>
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-muted-foreground">Opens a prepared LunaAI chat. Sign-in and existing usage limits apply.</p>
            <button type="submit" disabled={!topic.trim()} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">Continue with LunaAI →</button>
          </div>
        </form>
      </section>
      <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">AI can make mistakes and may suggest inaccurate references. Verify every source and citation using the original publication or a trusted library database.</p>
    </main>
  );
}
