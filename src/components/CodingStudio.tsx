import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";

type CodingMode = "explain" | "debug" | "practice" | "project" | "sql" | "engineering";

const MODES: { id: CodingMode; label: string; description: string; instruction: string }[] = [
  { id: "explain", label: "Explain code", description: "Understand a concept or code snippet step by step.", instruction: "Explain the concept or code I share in small steps. Define unfamiliar terms, trace the logic, and use a small illustrative example. Ask me to share the snippet if needed." },
  { id: "debug", label: "Debugging coach", description: "Investigate an error and learn how to fix it.", instruction: "Help me debug systematically. Ask for the exact error, relevant code, expected behaviour, and what I have tried. Explain likely causes, suggest one safe diagnostic step at a time, and explain each proposed change. Do not claim code has been run or tested." },
  { id: "practice", label: "Coding practice", description: "Get level-appropriate exercises with hints and solutions.", instruction: "Create a short set of programming exercises suited to my level and language. Start with a clear task and examples, then provide progressive hints. Keep full solutions separate until I ask, and explain the reasoning." },
  { id: "project", label: "Project planner", description: "Turn an idea into milestones, features and a manageable build plan.", instruction: "Help me plan a small learning project. Define the goal, intended users, core features, suggested beginner-friendly technology choices, milestones, test cases, and optional extensions. Keep the first version achievable and explain trade-offs." },
  { id: "sql", label: "SQL learning", description: "Practise queries, joins, filtering and database concepts.", instruction: "Teach the SQL topic through a small example schema, explain the query clause by clause, and give me a practice question with hints. Use fictional sample data and avoid destructive database commands." },
  { id: "engineering", label: "Engineering concepts", description: "Understand formulas, units and technical problem-solving.", instruction: "Explain the engineering concept, define symbols and units, state assumptions, and work through a simple illustrative example step by step. Check dimensional consistency and distinguish idealised examples from real-world design." },
];

export function CodingStudio({ initialMode, onBack }: { initialMode: CodingMode; onBack: () => void }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<CodingMode>(initialMode);
  const [topic, setTopic] = useState("");
  const [language, setLanguage] = useState("not specified");
  const [level, setLevel] = useState("beginner");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = topic.trim();
    if (!trimmed) return;
    const selected = MODES.find((item) => item.id === mode)!;
    const prompt = "Act as a patient coding and technical learning tutor. " + selected.instruction
      + "\n\nMy task, topic, error, or project idea: " + trimmed
      + "\nProgramming language or tool: " + language + ".\nMy experience level: " + level + "."
      + "\n\nTeach the reasoning, not just the answer. Use accessible, age-appropriate explanations and small examples. Never claim you executed or tested code. Do not ask me to share passwords, API keys, access tokens, private data, or production credentials. Warn me before any command that could delete data, change permissions, or affect a live system. Prefer safe examples and explain how I can test changes in a non-production environment.";
    void navigate({ to: "/luna-ai", search: { q: prompt } });
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 pb-28 sm:px-6 sm:py-14">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">← Back to all AI tools</button>
      <section className="mt-6 rounded-3xl border border-border bg-card p-6 sm:p-10">
        <span className="inline-flex rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">CODE & BUILD</span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Coding Studio</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Learn to code by understanding the logic, working through errors and planning projects one step at a time.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-7">
          <fieldset>
            <legend className="text-sm font-semibold text-foreground">1. Choose what you want to do</legend>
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
            <label htmlFor="coding-topic" className="text-sm font-semibold text-foreground">2. Describe your task or idea</label>
            <textarea id="coding-topic" required maxLength={1000} rows={4} value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. Explain how a Python for-loop works, or help me understand this TypeError…" className="mt-2 w-full resize-y rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15" />
            <p className="mt-1 text-xs text-muted-foreground">{topic.length} / 1,000 characters. Share code later in LunaAI, after removing secrets and personal data.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="coding-language" className="text-sm font-semibold text-foreground">3. Language or tool</label>
              <select id="coding-language" value={language} onChange={(event) => setLanguage(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary">
                <option value="not specified">Not specified</option>
                <option value="Python">Python</option>
                <option value="JavaScript / TypeScript">JavaScript / TypeScript</option>
                <option value="Java">Java</option>
                <option value="C / C++">C / C++</option>
                <option value="HTML / CSS">HTML / CSS</option>
                <option value="SQL">SQL</option>
                <option value="MATLAB">MATLAB</option>
                <option value="another language">Another language</option>
              </select>
            </div>
            <div>
              <label htmlFor="coding-level" className="text-sm font-semibold text-foreground">4. Experience level</label>
              <select id="coding-level" value={level} onChange={(event) => setLevel(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary">
                <option value="beginner">Beginner</option>
                <option value="some experience">Some experience</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-muted-foreground">Opens a prepared LunaAI chat. Sign-in and existing usage limits apply.</p>
            <button type="submit" disabled={!topic.trim()} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">Continue with LunaAI →</button>
          </div>
        </form>
      </section>
      <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">Review suggested code before using it. Test changes safely and never paste passwords, API keys or private credentials into a chat.</p>
    </main>
  );
}
