import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowUp, Sparkles } from "lucide-react";

const EXAMPLES = [
  "Explain a complex idea",
  "Create study notes",
  "Plan a project",
  "Explore a career",
] as const;

/**
 * Home-page AI search: sends the question to StudyLuna AI and opens a fresh chat.
 */
export function HomeAiSearch() {
  const navigate = useNavigate();
  const [value, setValue] = useState("");

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) return;
    void navigate({ to: "/luna-ai", search: { q } });
  };

  return (
    <div className="w-full">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask(value);
        }}
        className="group flex items-center gap-2 rounded-[1.35rem] border border-[#e7e1f1] bg-white p-2.5 pl-5 shadow-[0_12px_40px_rgba(75,53,128,.09)] transition-all focus-within:border-violet-300 focus-within:shadow-[0_14px_44px_rgba(109,76,230,.14)]"
      >
        <Sparkles className="h-5 w-5 shrink-0 text-violet-600" />
        <label className="sr-only" htmlFor="home-ai-search">
          Ask StudyLuna AI anything
        </label>
        <input
          id="home-ai-search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="What would you like to learn today?"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-3 text-sm text-[#302943] placeholder:text-[#a39caf] focus:outline-none sm:text-base"
        />
        <button
          type="submit"
          aria-label="Ask StudyLuna AI"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#6d4ce6] text-white transition-all hover:bg-[#5d3bd5] disabled:cursor-not-allowed disabled:opacity-40"
          disabled={!value.trim()}
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => ask(example)}
            className="rounded-full border border-[#eae5f2] bg-white/80 px-3.5 py-2 text-xs font-medium text-[#777087] transition-colors hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}
