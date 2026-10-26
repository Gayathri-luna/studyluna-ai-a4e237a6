import type { Database } from "@/integrations/supabase/types";

export type Opportunity = Database["public"]["Tables"]["opportunities"]["Row"];
export type Podcast = Database["public"]["Tables"]["podcasts"]["Row"];
export type Skill = Database["public"]["Tables"]["skills"]["Row"];
export type FeedPrefs = Database["public"]["Tables"]["feed_preferences"]["Row"];

export interface StudentFeedContext {
  branch: string;
  city: string;
  state: string;
  skills: string[];
  interests: string[];
  careerGoal: string;
  categories: string[];
}

const norm = (value: string) => value.toLowerCase().trim();

const ACRONYMS = new Set(["ai", "ml", "sql", "css", "html", "api", "iot", "cad", "pcb", "embedded c"]);

const cap = (value: string) => (ACRONYMS.has(value.toLowerCase()) ? value.toUpperCase() : value.charAt(0).toUpperCase() + value.slice(1));

export function daysLeft(deadline: string): number {
  const d = new Date(deadline + "T23:59:59");
  return Math.ceil((d.getTime() - Date.now()) / 86_400_000);
}

export function safeExternalUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

/** Extract a YouTube video id from a watch/shorts/youtu.be URL. */
export function youtubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") return parsed.pathname.slice(1) || null;
    if (parsed.hostname.endsWith("youtube.com")) {
      if (parsed.pathname === "/watch") return parsed.searchParams.get("v");
      const shorts = parsed.pathname.match(/^\/shorts\/([^/]+)/);
      if (shorts) return shorts[1]!;
    }
  } catch {
    return null;
  }
  return null;
}

export interface Scored {
  score: number;
  reasons: string[];
  gaps: string[];
}

/**
 * Deterministic ranking from branch, skills (overlap and gaps), interests,
 * career goal, location and deadline urgency. Only explicit student data is used.
 */
export function scoreOpportunity(op: Opportunity, ctx: StudentFeedContext): Scored {
  let score = 0;
  const reasons: string[] = [];
  const gaps: string[] = [];

  const branches = op.branches.map(norm);
  const branchMatch = branches.length === 0 || (ctx.branch !== "" && branches.includes(norm(ctx.branch)));
  if (branchMatch) {
    score += 25;
    if (branches.length > 0) reasons.push("Matches your branch");
  }

  const mySkills = ctx.skills.map(norm);
  const required = (op.required_skills ?? []).map(norm);
  const matchedSkills = required.filter((skill) => mySkills.includes(skill));
  for (const skill of required) if (!mySkills.includes(skill)) gaps.push(cap(skill));
  if (matchedSkills.length > 0) {
    score += Math.min(20, matchedSkills.length * 7);
    reasons.push(`Uses your ${matchedSkills.slice(0, 3).map(cap).join(", ")}`);
  }

  const text = `${op.title} ${op.description ?? ""}`.toLowerCase();
  const interestHits = ctx.interests.filter((interest) => norm(interest) !== "" && text.includes(norm(interest)));
  if (interestHits.length > 0) {
    score += Math.min(18, interestHits.length * 9);
    reasons.push(`Related to ${interestHits.slice(0, 2).map(cap).join(" and ")}`);
  }
  if (ctx.careerGoal.trim() !== "" && text.includes(norm(ctx.careerGoal))) {
    score += 8;
    reasons.push("Connects to your career goal");
  }

  if (ctx.city.trim() !== "" && op.city && norm(op.city).includes(norm(ctx.city))) {
    score += 15;
    reasons.push("In your city");
  } else if (ctx.state.trim() !== "" && op.state && norm(op.state).includes(norm(ctx.state))) {
    score += 10;
    reasons.push("In your state");
  }
  if (op.remote) score += 6;

  if (ctx.categories.includes(op.type)) {
    score += 10;
    reasons.push("You asked for this type");
  }

  const left = daysLeft(op.deadline);
  if (left <= 3) {
    score += 12;
    reasons.push("Deadline is very close");
  } else if (left <= 7) {
    score += 8;
  } else if (left <= 14) {
    score += 4;
  }

  return { score, reasons, gaps };
}

export function rankForYou(items: Opportunity[], ctx: StudentFeedContext): { op: Opportunity; scored: Scored }[] {
  return items
    .map((op) => ({ op, scored: scoreOpportunity(op, ctx) }))
    .sort((a, b) => b.scored.score - a.scored.score || a.op.deadline.localeCompare(b.op.deadline));
}

export function whyLine(scored: Scored): string | null {
  const parts = [...scored.reasons];
  if (scored.gaps.length > 0) parts.push(`Skills to build: ${scored.gaps.slice(0, 3).join(", ")}`);
  return parts.length > 0 ? parts.join(" · ") : null;
}
