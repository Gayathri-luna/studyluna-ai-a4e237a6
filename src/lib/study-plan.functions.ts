import { createServerFn } from "@tanstack/react-start";
import { createOpenAI } from "@ai-sdk/openai";
import { Output, streamText } from "ai";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const InputSchema = z.object({
  kind: z.enum(["daily", "exam", "subject", "skill"]),
  focus: z.string().min(2).max(300),
  days: z.number().int().min(1).max(30),
  minutesPerDay: z.number().int().min(15).max(480),
  context: z.string().max(2000).default(""),
});

const PlanSchema = z.object({
  title: z.string(),
  summary: z.string(),
  tasks: z.array(
    z.object({
      dayIndex: z.number(),
      title: z.string(),
      detail: z.string(),
      minutes: z.number(),
    }),
  ),
});

export type GeneratedPlan = z.infer<typeof PlanSchema>;

const KIND_BRIEF: Record<string, string> = {
  daily: "a day-by-day study plan for regular learning",
  exam: "a revision plan that peaks right before the exam",
  subject: "a subject plan covering the syllabus in a sensible order",
  skill: "a practical skill-learning plan with building and practice",
};

export const generateStudyPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }): Promise<GeneratedPlan> => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("StudyLuna.ai is not configured yet (missing AI credentials).");

    const lovable = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey: key,
      headers: { "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    });

    const result = streamText({
      model: lovable.responses("openai/gpt-6-astra") as unknown as Parameters<typeof streamText>[0]["model"],
      output: Output.object({ schema: PlanSchema }),
      system:
        "You are StudyLuna.ai, a study planner for school students, college and university learners, and independent learners across subjects and skill areas. Adapt the plan to the learner context and focus provided. Build realistic plans that fit the available time. Never invent exam dates or facts. Write plain text with no LaTeX.",
      prompt: `Build ${KIND_BRIEF[data.kind]}.

Focus: ${data.focus}
Number of days: ${data.days}
Study time per day: ${data.minutesPerDay} minutes
Student context:
${data.context || "no extra context given"}

Rules:
- Give 1 to 3 tasks per day, dayIndex starting at 0 and never above ${data.days - 1}.
- Total minutes per day must stay close to ${data.minutesPerDay}.
- Mix learning, practice and revision. Put revision near the end.
- Task titles are short. Detail is one or two clear sentences on exactly what to do.`,
      providerOptions: {
        openai: {
          forceReasoning: true,
          reasoningEffort: "low",
          reasoningSummary: "auto",
          store: false,
          include: ["reasoning.encrypted_content"],
        },
      },
    });

    const plan = await result.output;
    return {
      ...plan,
      tasks: plan.tasks
        .filter((task) => task.title.trim() !== "")
        .map((task) => ({
          ...task,
          dayIndex: Math.min(Math.max(Math.round(task.dayIndex), 0), data.days - 1),
          minutes: Math.min(Math.max(Math.round(task.minutes), 5), 240),
        }))
        .slice(0, data.days * 3),
    };
  });
