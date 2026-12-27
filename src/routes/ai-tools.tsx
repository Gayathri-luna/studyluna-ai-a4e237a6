import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, BookOpen, BriefcaseBusiness, Code2, FileText, Lightbulb, Search, Sparkles } from "lucide-react";
import { ResearchStudio } from "@/components/ResearchStudio";
import { CodingStudio } from "@/components/CodingStudio";
import { CreativeStudio } from "@/components/CreativeStudio";

const DESCRIPTION = "Explore StudyLuna AI tools for studying, writing, research, coding, creativity and career preparation.";
export const Route = createFileRoute("/ai-tools")({
  head: () => ({ meta: [
    { title: "AI Tools for Students | StudyLuna AI" },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: "AI Tools for Students | StudyLuna AI" },
    { property: "og:description", content: DESCRIPTION },
  ] }),
  component: AiToolsPage,
});

const CATEGORIES = [
  { id: "study", name: "Study & Learning", icon: BookOpen, description: "Understand concepts and study with confidence." },
  { id: "writing", name: "Writing & Documents", icon: FileText, description: "Plan, refine and organise your writing." },
  { id: "research", name: "Research", icon: Search, description: "Explore topics and organise research." },
  { id: "coding", name: "Coding & Technical", icon: Code2, description: "Build technical understanding and practise." },
  { id: "creative", name: "Presentation & Creativity", icon: Lightbulb, description: "Turn ideas into clear, creative outputs." },
  { id: "career", name: "Career & Productivity", icon: BriefcaseBusiness, description: "Plan skills, goals and career next steps." },
] as const;

type StudyKitFormat = "flashcards" | "notes" | "quiz" | "guide";
type WritingMode = "essay" | "clarity" | "paraphrase" | "email" | "outline" | "report";
type ResearchMode = "question" | "scope" | "strategy" | "evaluate" | "review" | "proposal";
type CodingMode = "explain" | "debug" | "practice" | "project" | "sql" | "engineering";
type CreativeMode = "presentation" | "slides" | "brainstorm" | "mindmap" | "diagram" | "story";

const STUDY_KIT_FORMATS: Partial<Record<string, StudyKitFormat>> = {
  "Flashcard Generator": "flashcards",
  "Quiz Generator": "quiz",
  "Study Notes Generator": "notes",
  "Study Guide Generator": "guide",
};


const WRITING_TOOL_MODES: Partial<Record<string, WritingMode>> = {
  "Essay Assistant": "essay",
  "Grammar Checker": "clarity",
  "Professional Writing Assistant": "clarity",
  "Paraphrasing Assistant": "paraphrase",
  "Email Writer": "email",
  "Professional Email Assistant": "email",
  "Report Generator": "report",
  "Assignment Outline Generator": "outline",
};

const RESEARCH_TOOL_MODES: Partial<Record<string, ResearchMode>> = {
  "Research Assistant": "question",
  "Topic Explorer": "scope",
  "Research Paper Summarizer": "evaluate",
  "Citation Assistant": "evaluate",
  "Source Organizer": "review",
  "Literature Review Planner": "review",
};

const CODING_TOOL_MODES: Partial<Record<string, CodingMode>> = {
  "Code Explainer": "explain",
  "Debugging Assistant": "debug",
  "Programming Practice Generator": "practice",
  "Project Idea Generator": "project",
  "SQL Assistant": "sql",
  "Engineering Formula Assistant": "engineering",
};

const CREATIVE_TOOL_MODES: Partial<Record<string, CreativeMode>> = {
  "Presentation Outline Generator": "presentation",
  "Slide Content Assistant": "slides",
  "Brainstorming Assistant": "brainstorm",
  "Mind Map Planner": "mindmap",
  "Diagram Description Generator": "diagram",
  "Creative Writing Assistant": "story",
};

const TOOLS = [
  { name: "AI Tutor", category: "study", description: "Get a clear, level-aware explanation of a topic." },
  { name: "PDF to Notes", category: "study", description: "Turn document content into structured study notes." },
  { name: "PDF Summarizer", category: "study", description: "Understand the key ideas in a document." },
  { name: "Text Summarizer", category: "study", description: "Condense long text into useful takeaways." },
  { name: "Flashcard Generator", category: "study", description: "Create question-and-answer revision cards." },
  { name: "Quiz Generator", category: "study", description: "Generate practice questions from a topic." },
  { name: "Practice Question Generator", category: "study", description: "Practise a subject with targeted questions." },
  { name: "Explain Any Topic", category: "study", description: "Break a difficult concept into simple steps." },
  { name: "Study Plan Generator", category: "study", description: "Create a realistic study schedule around your goals." },
  { name: "Study Notes Generator", category: "study", description: "Create structured notes with definitions, examples and a quick recap." },
  { name: "Study Guide Generator", category: "study", description: "Build a step-by-step learning guide with practice and revision checkpoints." },
  { name: "Concept Simplifier", category: "study", description: "Make complex ideas easier to understand." },
  { name: "Essay Assistant", category: "writing", description: "Plan and improve an essay in your own voice." },
  { name: "Grammar Checker", category: "writing", description: "Find grammar issues and improve clarity." },
  { name: "Paraphrasing Assistant", category: "writing", description: "Explore clearer ways to express your own ideas." },
  { name: "Email Writer", category: "writing", description: "Draft clear, polite emails for school or work." },
  { name: "Report Generator", category: "writing", description: "Organise report sections and supporting points." },
  { name: "Assignment Outline Generator", category: "writing", description: "Build a structured outline for an assignment." },
  { name: "Professional Writing Assistant", category: "writing", description: "Improve tone, structure and readability." },
  { name: "Research Assistant", category: "research", description: "Break a research question into manageable steps." },
  { name: "Topic Explorer", category: "research", description: "Discover subtopics, questions and useful directions." },
  { name: "Research Paper Summarizer", category: "research", description: "Extract the purpose, method and main findings." },
  { name: "Citation Assistant", category: "research", description: "Format citation details you provide." },
  { name: "Source Organizer", category: "research", description: "Group notes and sources by theme." },
  { name: "Literature Review Planner", category: "research", description: "Plan themes and sections for a literature review." },
  { name: "Code Explainer", category: "coding", description: "Understand code line by line." },
  { name: "Debugging Assistant", category: "coding", description: "Reason through errors and possible fixes." },
  { name: "SQL Assistant", category: "coding", description: "Learn SQL queries and database concepts." },
  { name: "Programming Practice Generator", category: "coding", description: "Create coding exercises for your level." },
  { name: "Project Idea Generator", category: "coding", description: "Explore project ideas based on your interests." },
  { name: "Engineering Formula Assistant", category: "coding", description: "Understand formulas, symbols and worked examples." },
  { name: "Technical Interview Practice", category: "coding", description: "Practise explaining technical concepts." },
  { name: "Presentation Outline Generator", category: "creative", description: "Structure a presentation around a clear message." },
  { name: "Slide Content Assistant", category: "creative", description: "Draft concise content for individual slides." },
  { name: "Brainstorming Assistant", category: "creative", description: "Generate and organise possible ideas." },
  { name: "Mind Map Planner", category: "creative", description: "Arrange a topic into connected branches." },
  { name: "Diagram Description Generator", category: "creative", description: "Plan the parts and labels of a diagram." },
  { name: "Creative Writing Assistant", category: "creative", description: "Develop story ideas, characters and outlines." },
  { name: "Resume Builder", category: "career", description: "Organise your real experience into a clear resume." },
  { name: "Interview Preparation", category: "career", description: "Practise common interview questions and answers." },
  { name: "Career Roadmap Generator", category: "career", description: "Map learning steps toward a career goal." },
  { name: "Skill Gap Analyzer", category: "career", description: "Compare your current skills with a target role." },
  { name: "Smart Study Planner", category: "career", description: "Prioritise tasks and organise study time." },
  { name: "Task Organizer", category: "career", description: "Turn a large goal into actionable tasks." },
  { name: "Goal Planner", category: "career", description: "Set milestones and review your progress." },
  { name: "Professional Email Assistant", category: "career", description: "Prepare professional messages with the right tone." },
] as const;

type StudyLevel = "school" | "college" | "independent";

const STUDY_KIT_OPTIONS: { id: StudyKitFormat; label: string; description: string }[] = [
  { id: "flashcards", label: "Flashcards", description: "Question-and-answer cards for active recall." },
  { id: "quiz", label: "Practice quiz", description: "Questions with an answer key and explanations." },
  { id: "notes", label: "Study notes", description: "Organised notes, definitions, examples and recap." },
  { id: "guide", label: "Study guide", description: "A learning sequence with practice and revision checkpoints." },
];

const STUDY_KIT_PROMPTS: Record<StudyKitFormat, string> = {
  flashcards: "Create 10 to 15 useful study flashcards. Format each as FRONT and BACK, cover the important ideas, and keep each answer concise.",
  quiz: "Create a practice quiz with 6 multiple-choice questions, 3 true/false questions and 2 short-answer questions. Put the answer key with brief explanations at the end.",
  notes: "Create clear, structured study notes with: Overview, Key Concepts, Important Definitions, Examples, Common Confusions, and Quick Revision.",
  guide: "Create a step-by-step study guide with prerequisites, a sensible learning order, key ideas to understand, short practice activities and a final revision checklist.",
};

function StudyKitBuilder({ initialFormat, onBack }: { initialFormat: StudyKitFormat; onBack: () => void }) {
  const navigate = useNavigate();
  const [format, setFormat] = useState<StudyKitFormat>(initialFormat);
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState<StudyLevel>("school");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTopic = topic.trim();
    if (!trimmedTopic) return;
    const levelLabel = level === "school" ? "school-level learner" : level === "college" ? "college or university learner" : "independent learner";
    const formatLabel = format === "quiz" ? "practice quiz" : format === "guide" ? "study guide" : format === "notes" ? "set of study notes" : "set of study flashcards";
    const prompt = "Help me build a " + formatLabel + " for: " + trimmedTopic + ".\n\nMy learning level: " + levelLabel + ".\n\n" + STUDY_KIT_PROMPTS[format] + "\n\nTeach for understanding, use age-appropriate language, define unfamiliar terms, and include examples where useful. Do not present uncertain facts as certain. Help me learn and practise rather than write work for me to submit unchanged.";
    void navigate({ to: "/luna-ai", search: { q: prompt } });
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 pb-28 sm:px-6 sm:py-14">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">← Back to all AI tools</button>
      <section className="mt-6 rounded-3xl border border-border bg-card p-6 sm:p-10">
        <span className="inline-flex rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">STUDY TOOLKIT</span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Build your study kit</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Choose what you want to create, tell LunaAI what you are learning, and choose the learning level that suits you.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-7">
          <fieldset>
            <legend className="text-sm font-semibold text-foreground">1. Choose a study format</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {STUDY_KIT_OPTIONS.map((option) => (
                <button key={option.id} type="button" aria-pressed={format === option.id} onClick={() => setFormat(option.id)} className={"rounded-xl border p-4 text-left transition-colors " + (format === option.id ? "border-primary bg-primary/5 ring-1 ring-primary/30" : "border-border bg-background hover:border-primary/40")}>
                  <span className="block font-semibold text-foreground">{option.label}</span>
                  <span className="mt-1 block text-sm leading-5 text-muted-foreground">{option.description}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="study-topic" className="text-sm font-semibold text-foreground">2. What topic are you learning?</label>
              <input id="study-topic" required maxLength={160} value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. Photosynthesis, quadratic equations…" className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15" />
            </div>
            <div>
              <label htmlFor="study-level" className="text-sm font-semibold text-foreground">3. Your learning level</label>
              <select id="study-level" value={level} onChange={(event) => setLevel(event.target.value as StudyLevel)} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
                <option value="school">School</option>
                <option value="college">College / university</option>
                <option value="independent">Independent learning</option>
              </select>
            </div>
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-muted-foreground">Opens a new LunaAI chat. Sign-in and existing usage limits apply.</p>
            <button type="submit" disabled={!topic.trim()} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">Create with LunaAI →</button>
          </div>
        </form>
      </section>
      <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">AI-generated material can contain mistakes. Check important facts against your textbook or teacher’s notes.</p>
    </main>
  );
}


const WRITING_MODES: { id: WritingMode; label: string; instruction: string }[] = [
  { id: "essay", label: "Essay planning", instruction: "Help me plan an essay with a clear thesis, balanced arguments, evidence I should look for, counterarguments and a logical paragraph structure. Do not write a complete submission for me." },
  { id: "clarity", label: "Grammar & clarity feedback", instruction: "Act as a writing tutor. First ask me to paste the draft I want reviewed in this chat. Then give feedback on grammar, clarity, sentence structure and organisation. Explain the reason for each important suggestion and preserve my own voice." },
  { id: "paraphrase", label: "Paraphrasing practice", instruction: "First ask me to share the short passage or idea I need to understand. Then teach me how to paraphrase it in my own words, explain the key meaning, offer a short illustrative example, and remind me to cite the original source where appropriate. Do not disguise copied text." },
  { id: "email", label: "Email drafting", instruction: "Help me draft a clear, polite email with an appropriate subject, greeting, concise message and sign-off. Use placeholders for details I have not supplied." },
  { id: "outline", label: "Assignment outline", instruction: "Create a structured assignment outline with sections, guiding questions, evidence to find and a checklist. Help me develop my own response rather than writing it for submission." },
  { id: "report", label: "Report structure", instruction: "Create a report framework with a title, purpose, section headings, evidence needs, findings structure and conclusion prompts. Do not invent data or results." },
];

function WritingStudio({ initialMode, onBack }: { initialMode: WritingMode; onBack: () => void }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<WritingMode>(initialMode);
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("teacher or lecturer");
  const [tone, setTone] = useState("clear and natural");
  const [length, setLength] = useState("concise");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = topic.trim();
    if (!subject) return;
    const selected = WRITING_MODES.find((item) => item.id === mode)!;
    const prompt = "Act as a supportive writing tutor. " + selected.instruction + "\n\nMy writing task or topic: " + subject + ".\n\nIntended audience: " + audience + ".\nPreferred tone: " + tone + ".\nPreferred length: " + length + ".\n\nAsk a clarifying question if an essential detail is missing. Be transparent about assumptions, do not invent sources or facts, and explain useful improvements so I can learn.";
    void navigate({ to: "/luna-ai", search: { q: prompt } });
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 pb-28 sm:px-6 sm:py-14">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">← Back to all AI tools</button>
      <section className="mt-6 rounded-3xl border border-border bg-card p-6 sm:p-10">
        <span className="inline-flex rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">WRITING & DOCUMENTS</span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Writing Studio</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Plan your writing, practise paraphrasing, improve clarity or prepare a professional message with guided feedback from LunaAI.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-7">
          <fieldset>
            <legend className="text-sm font-semibold text-foreground">1. What would you like help with?</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {WRITING_MODES.map((item) => (
                <button key={item.id} type="button" aria-pressed={mode === item.id} onClick={() => setMode(item.id)} className={"rounded-xl border p-4 text-left transition-colors " + (mode === item.id ? "border-primary bg-primary/5 ring-1 ring-primary/30" : "border-border bg-background hover:border-primary/40")}>
                  <span className="block font-semibold text-foreground">{item.label}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="writing-topic" className="text-sm font-semibold text-foreground">2. Describe your task or topic</label>
            <textarea id="writing-topic" required maxLength={1000} rows={4} value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. Plan an essay about renewable energy, or draft an email asking about assignment feedback…" className="mt-2 w-full resize-y rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15" />
            <p className="mt-1 text-xs text-muted-foreground">{topic.length} / 1,000 characters. Don't include passwords, contact details or other private information.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="writing-audience" className="text-sm font-semibold text-foreground">3. Intended audience</label>
              <select id="writing-audience" value={audience} onChange={(event) => setAudience(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary">
                <option value="teacher or lecturer">Teacher or lecturer</option>
                <option value="classmates or peers">Classmates or peers</option>
                <option value="a school or college office">School or college office</option>
                <option value="a workplace or organisation">Workplace or organisation</option>
                <option value="a general audience">General audience</option>
              </select>
            </div>
            <div>
              <label htmlFor="writing-tone" className="text-sm font-semibold text-foreground">4. Preferred tone</label>
              <select id="writing-tone" value={tone} onChange={(event) => setTone(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary">
                <option value="clear and natural">Clear and natural</option>
                <option value="formal and academic">Formal and academic</option>
                <option value="friendly and polite">Friendly and polite</option>
                <option value="confident and professional">Confident and professional</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="writing-length" className="text-sm font-semibold text-foreground">5. Preferred length</label>
            <select id="writing-length" value={length} onChange={(event) => setLength(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary sm:max-w-sm">
              <option value="concise">Concise</option>
              <option value="moderate detail">Moderate detail</option>
              <option value="detailed">Detailed</option>
            </select>
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-muted-foreground">Opens a new LunaAI chat. Sign-in and existing usage limits apply.</p>
            <button type="submit" disabled={!topic.trim()} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">Continue with LunaAI →</button>
          </div>
        </form>
      </section>
      <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">Use AI as a learning and editing aid. Review the result, check facts and sources, and follow your school's academic integrity rules.</p>
    </main>
  );
}

function AiToolsPage() {
  const [builderFormat, setBuilderFormat] = useState<StudyKitFormat | null>(null);
  const [writingMode, setWritingMode] = useState<WritingMode | null>(null);
  const [researchMode, setResearchMode] = useState<ResearchMode | null>(null);
  const [codingMode, setCodingMode] = useState<CodingMode | null>(null);
  const [creativeMode, setCreativeMode] = useState<CreativeMode | null>(null);
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => TOOLS.filter((tool) => {
    const matchesCategory = category === "all" || tool.category === category;
    const text = `${tool.name} ${tool.description}`.toLowerCase();
    return matchesCategory && text.includes(query.trim().toLowerCase());
  }), [category, query]);

  if (builderFormat) return <StudyKitBuilder initialFormat={builderFormat} onBack={() => setBuilderFormat(null)} />;
  if (writingMode) return <WritingStudio initialMode={writingMode} onBack={() => setWritingMode(null)} />;
  if (researchMode) return <ResearchStudio initialMode={researchMode} onBack={() => setResearchMode(null)} />;
  if (codingMode) return <CodingStudio initialMode={codingMode} onBack={() => setCodingMode(null)} />;
  if (creativeMode) return <CreativeStudio initialMode={creativeMode} onBack={() => setCreativeMode(null)} />;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 pb-28 sm:px-6 sm:py-14">
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"><Sparkles className="size-4" /> STUDYLUNA AI TOOLKIT</span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">Find the right tool for your next step.</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">Explore study, writing, research, coding, creativity and career helpers. Search by task or browse a category.</p>
          <label className="mt-7 flex max-w-2xl items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 focus-within:border-primary">
            <Search className="size-5 shrink-0 text-muted-foreground" />
            <span className="sr-only">Search AI tools</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tools, e.g. summarise a PDF…" className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" />
            {query && <button type="button" onClick={() => setQuery("")} className="text-xs font-semibold text-primary">Clear</button>}
          </label>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex gap-2 overflow-x-auto pb-3" aria-label="Filter tools by category">
          <button type="button" onClick={() => setCategory("all")} aria-pressed={category === "all"} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${category === "all" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground"}`}>All tools ({TOOLS.length})</button>
          {CATEGORIES.map((item) => <button key={item.id} type="button" onClick={() => setCategory(item.id)} aria-pressed={category === item.id} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${category === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground"}`}>{item.name}</button>)}
        </div>
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-foreground">{category === "all" ? "All AI tools" : CATEGORIES.find((item) => item.id === category)?.name}</h2>
          <p className="text-sm text-muted-foreground">{filtered.length} shown</p>
        </div>
        {filtered.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => {
            const categoryName = CATEGORIES.find((item) => item.id === tool.category)?.name ?? "Study";
            const studyKitFormat = STUDY_KIT_FORMATS[tool.name];
            const writingToolMode = WRITING_TOOL_MODES[tool.name];
            const researchToolMode = RESEARCH_TOOL_MODES[tool.name];
            const codingToolMode = CODING_TOOL_MODES[tool.name];
            const creativeToolMode = CREATIVE_TOOL_MODES[tool.name];
            return <article key={tool.name} className="flex min-h-52 flex-col rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-xs font-medium text-muted-foreground">{categoryName}</p><h3 className="mt-1 text-lg font-bold text-foreground">{tool.name}</h3></div>
                <span className="shrink-0 rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">Limited free</span>
              </div>
              <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{tool.description}</p>
              {creativeToolMode ? (
                <button type="button" onClick={() => setCreativeMode(creativeToolMode)} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Open Creative Studio <ArrowRight className="size-4" /></button>
              ) : codingToolMode ? (
                <button type="button" onClick={() => setCodingMode(codingToolMode)} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Open Coding Studio <ArrowRight className="size-4" /></button>
              ) : researchToolMode ? (
                <button type="button" onClick={() => setResearchMode(researchToolMode)} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Open Research Studio <ArrowRight className="size-4" /></button>
              ) : writingToolMode ? (
                <button type="button" onClick={() => setWritingMode(writingToolMode)} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Open Writing Studio <ArrowRight className="size-4" /></button>
              ) : studyKitFormat ? (
                <button type="button" onClick={() => setBuilderFormat(studyKitFormat)} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Build with Study Kit <ArrowRight className="size-4" /></button>
              ) : (
                <Link to="/luna-ai" search={{ q: `Help me with ${tool.name.toLowerCase()}. ${tool.description} Ask me for the information you need, then guide me step by step.` }} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Try with LunaAI <ArrowRight className="size-4" /></Link>
              )}
            </article>;
          })}
        </div> : <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center"><p className="font-semibold text-foreground">No matching tools</p><p className="mt-1 text-sm text-muted-foreground">Try another search or choose a different category.</p></div>}
      </section>

      <aside className="mt-10 rounded-2xl border border-border bg-muted/40 p-5 sm:p-6">
        <h2 className="font-semibold text-foreground">How these tools work today</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Flashcard Generator, Quiz Generator, Study Notes Generator and Study Guide Generator open Study Kit Builder. Writing tools open Writing Studio. Research tools open Research Studio. Code Explainer, Debugging Assistant, SQL Assistant, Programming Practice Generator, Project Idea Generator and Engineering Formula Assistant open Coding Studio. Presentation Outline Generator, Slide Content Assistant, Brainstorming Assistant, Mind Map Planner, Diagram Description Generator and Creative Writing Assistant open Creative Studio. Each guided workflow collects task details before starting a prepared LunaAI chat. Other cards still open LunaAI with a task-specific prompt. These workflows use the existing assistant rather than separate AI engines, so LunaAI sign-in and usage limits apply. Review important answers and verify sources before using them in assignments or research.</p>
      </aside>
    </main>
  );
}
