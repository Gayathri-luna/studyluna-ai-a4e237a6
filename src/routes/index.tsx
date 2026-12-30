import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Compass, Layers3, Sparkles } from "lucide-react";
import { HomeAiSearch } from "@/components/HomeAiSearch";

const DESCRIPTION =
  "Ask questions, understand difficult topics, create projects and explore your future with StudyLuna AI.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StudyLuna AI — Learn anything" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "StudyLuna AI — Learn anything" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://studyluna-ai.lovable.app/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "StudyLuna AI — Learn anything" },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: "https://studyluna-ai.lovable.app/" }],
  }),
  component: HomePage,
});

const DESTINATIONS = [
  {
    title: "Study Hub",
    description: "Understand topics and make learning stick.",
    to: "/hub",
    icon: BookOpen,
  },
  {
    title: "AI Tools",
    description: "Turn questions and ideas into useful work.",
    to: "/ai-tools",
    icon: Sparkles,
  },
  {
    title: "Projects",
    description: "Learn by making something of your own.",
    to: "/projects",
    icon: Layers3,
  },
  {
    title: "Career Hub",
    description: "Discover skills and plan your next steps.",
    to: "/career-hub",
    icon: Compass,
  },
] as const;

function HomePage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#fbfaff] text-[#211b35]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] bg-[radial-gradient(ellipse_at_50%_0%,rgba(174,151,255,.22),transparent_68%)]"
      />

      <section className="px-5 pb-16 pt-20 sm:px-8 sm:pb-20 sm:pt-28">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-violet-700 shadow-sm shadow-violet-100/70">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
            A brighter way to learn
          </div>

          <h1 className="mt-7 max-w-3xl text-balance text-4xl font-semibold leading-[1.12] tracking-[-.045em] text-[#211b35] sm:text-5xl md:text-6xl">
            Your learning journey
            <span className="block bg-gradient-to-r from-violet-600 via-purple-500 to-indigo-500 bg-clip-text pb-1 text-transparent">
              starts here.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-[#716b80] sm:text-lg sm:leading-8">
            Ask anything. Learn anything. Create anything.
            <span className="block">One simple space to move curious ideas forward.</span>
          </p>

          <div className="mt-8 w-full max-w-2xl">
            <HomeAiSearch />
          </div>

          <p className="mt-8 text-xs font-medium tracking-wide text-[#918aa2]">
            MADE FOR CURIOUS MINDS
          </p>
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6 flex flex-col gap-2 text-center sm:mb-8">
            <h2 className="text-xl font-semibold tracking-tight text-[#302943] sm:text-2xl">
              Explore StudyLuna
            </h2>
            <p className="text-sm text-[#827b91]">
              Pick a place to begin. You can explore the rest anytime.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DESTINATIONS.map(({ title, description, to, icon: Icon }) => (
              <Link
                key={title}
                to={to}
                className="group rounded-2xl border border-[#ece8f5] bg-white/90 p-5 shadow-[0_5px_24px_rgba(54,35,94,.035)] transition-all duration-200 hover:-translate-y-1 hover:border-violet-200 hover:shadow-[0_12px_32px_rgba(91,65,150,.09)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f2edff] text-violet-650 transition-colors group-hover:bg-violet-100">
                  <Icon className="h-5 w-5 text-violet-700" />
                </span>
                <h3 className="mt-5 text-base font-semibold text-[#302943]">
                  {title}
                </h3>
                <p className="mt-1.5 min-h-10 text-sm leading-5 text-[#827b91]">
                  {description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700">
                  Explore <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-5 rounded-3xl border border-violet-100 bg-gradient-to-r from-[#f3efff] via-[#f8f5ff] to-[#f0f3ff] px-6 py-8 text-center sm:flex-row sm:px-9 sm:text-left">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#302943]">
              A small question can start something big.
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#766f86]">
              Keep exploring, keep creating, and take it one step at a time.
            </p>
          </div>
          <Link
            to="/luna-ai"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#6d4ce6] px-5 text-sm font-semibold text-white shadow-md shadow-violet-200/70 transition-colors hover:bg-[#5d3bd5] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500"
          >
            Meet LunaAI <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#eeeaf5] px-5 py-7 sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-x-6 gap-y-3 text-xs text-[#8b8499]">
          <Link to="/privacy-policy" className="transition-colors hover:text-violet-700">Privacy</Link>
          <Link to="/terms-of-service" className="transition-colors hover:text-violet-700">Terms</Link>
          <Link to="/contact" className="transition-colors hover:text-violet-700">Contact</Link>
          <span>© {new Date().getFullYear()} StudyLuna AI</span>
        </div>
      </footer>
    </main>
  );
}
