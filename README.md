# StudyLuna AI

> **A student-first AI learning workspace to help learners study, create, build, and grow.**

StudyLuna AI is an evolving EdTech product designed around the everyday learning journey—not a single subject or degree. It brings guided AI workflows, learning resources, planning tools, and personal study features into one place.

**Live product:** https://studyluna-ai.lovable.app

---

## Product vision

Make useful learning support easier to access by giving students one focused workspace for understanding concepts, practising skills, organising research, creating academic work responsibly, and tracking learning progress.

## What you can do

| Area | Capabilities |
| --- | --- |
| **LunaAI** | AI chat for learning questions and guided assistance |
| **AI Tools** | Searchable directory of student-focused workflows |
| **Study Kit Builder** | Create study notes, flashcards, quizzes, and study guides |
| **Writing Studio** | Plan essays, improve clarity, structure assignments, and draft communications |
| **Research Studio** | Develop research questions, plan literature reviews, and evaluate sources |
| **Coding Studio** | Learn programming concepts, work through debugging, and plan projects |
| **Creative Studio** | Plan presentations, brainstorm ideas, and structure diagrams |
| **Learning Hub** | Explore subjects, skills, exams, roadmaps, and learning resources |
| **Student Dashboard** | Review learning goals, activity, and progress |
| **Saved Study Outputs** | Keep selected LunaAI responses in a browser-based library |

AI tool workflows currently guide users into the existing LunaAI experience; they are not represented as separate AI engines. Availability and usage may depend on sign-in and product limits.

## Product principles

- **Student-first:** useful across school, university, and independent learning.
- **Learning over shortcuts:** encourage understanding, practice, and responsible use of AI.
- **Honest product UX:** make limitations and external or limited-free experiences clear.
- **Privacy-aware by design:** avoid sharing passwords, API keys, or sensitive personal information in prompts.
- **Build on what works:** evolve the existing product while preserving its working routes, accounts, and integrations.

## Technology

- React 19 and TypeScript
- TanStack Start and TanStack Router
- Vite
- Tailwind CSS
- Supabase authentication and data services
- AI SDK integrations
- Framer Motion and Motion

## Run locally

### Requirements

- [Bun](https://bun.sh/) (the repository's CI uses Bun)
- Git

### Setup

```bash
git clone https://github.com/Gayathri-luna/studyluna-ai-a4e237a6.git
cd studyluna-ai-a4e237a6
bun install
bun run dev
```

Copy `.env.example` to `.env` and replace the placeholders with credentials from your connected services. `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are the browser-side Supabase settings; service-role, AI, YouTube, cron, and database migration credentials must remain server-side and must never use the `VITE_` prefix. Only configure optional keys when you use the related feature. Never commit `.env` or real credentials.

### Available scripts

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the local development server |
| `bun run build` | Create a production build |
| `bun run preview` | Preview a production build |
| `bun run lint` | Run ESLint |
| `bun run format` | Format the repository with Prettier |

## Database migrations

The repository contains both Drizzle and Supabase migration histories. The project security hardening is represented in both histories, but the production migration runner must be confirmed before applying changes. Do not blindly replay either history against an existing database or run both migration systems against the same environment.

## Project status

StudyLuna AI is actively evolving. Features, workflows, and integrations may change as the product is developed and validated. GitHub Actions runs ESLint and a production build on pushes to `main` and pull requests targeting `main`; check the latest run for the current result.

## Founder & product development

StudyLuna AI is being built as a founder-led product initiative, with a focus on practical student needs, iterative product development, and responsible AI-assisted learning.

The roadmap is centred on improving the core learning experience, making workflows genuinely useful, strengthening reliability and privacy, and expanding support for students across disciplines.

## Contributing and feedback

Ideas, bug reports, and thoughtful feedback are welcome. When reporting an issue, include the affected page, steps to reproduce, and expected behaviour. Do not include passwords, tokens, private student records, or other sensitive information.

---

**StudyLuna AI — Learn with clarity. Build with confidence. Grow with purpose.**
