import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Route as RouteIcon, Code2, CircuitBoard, Target, BriefcaseBusiness, Heart, Newspaper, ChevronRight, Library, Compass, Headphones, Sparkles } from "lucide-react";

const DESCRIPTION = "Browse StudyLuna.ai courses, roadmaps, skills, projects, exams and career resources.";
export const Route = createFileRoute("/categories")({
  head: () => ({ meta: [
    { title: "Categories | StudyLuna.ai" },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: "Categories | StudyLuna.ai" },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CategoriesPage,
});

const CATEGORIES = [
  { title: "AI Tools", to: "/ai-tools", icon: Sparkles },
  { title: "Courses", to: "/subjects", icon: BookOpen },
  { title: "Roadmaps", to: "/roadmaps", icon: RouteIcon },
  { title: "Skills", to: "/skills", icon: Code2 },
  { title: "Projects", to: "/projects", icon: CircuitBoard },
  { title: "Exam Prep", to: "/exams", icon: Target },
  { title: "Govt Jobs", to: "/government-jobs", icon: BriefcaseBusiness },
  { title: "Smart Feed", to: "/smart-feed", icon: Sparkles },
  { title: "Opportunities", to: "/opportunities", icon: BriefcaseBusiness },
  { title: "Podcasts", to: "/podcasts", icon: Headphones },
  { title: "Health", to: "/health", icon: Heart },
  { title: "Updates", to: "/industry-news", icon: Newspaper },
  { title: "Resources", to: "/resources", icon: Library },
  { title: "Interests", to: "/interests", icon: Compass },
] as const;

function CategoriesPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
      <h1 className="text-4xl font-bold text-foreground">Categories</h1>
      <p className="mt-3 text-lg text-muted-foreground">What interests you?</p>
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {CATEGORIES.map(({ title, to, icon: Icon }) => (
          <Link key={to} to={to} className="group flex min-h-40 flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-ring">
            <Icon className="size-8 text-primary" aria-hidden="true" />
            <div className="mt-6 flex items-center justify-between gap-2"><h2 className="text-lg font-semibold text-foreground">{title}</h2><ChevronRight className="size-4 shrink-0 text-muted-foreground" /></div>
          </Link>
        ))}
      </div>
    </div>
  );
}