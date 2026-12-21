import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isProjectFileOwnedByProject, isPublicDuplicateCandidate } from "./project-security";

export interface DuplicateMatch {
  project_id: string;
  title: string;
  reason: string;
  score: number;
}

const tokens = (value: string | null | undefined) =>
  new Set(
    (value ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 2),
  );

/** Jaccard overlap between two text fields, 0 → 1. */
function similarity(a: string | null | undefined, b: string | null | undefined) {
  const left = tokens(a);
  const right = tokens(b);
  if (left.size === 0 || right.size === 0) return 0;
  let shared = 0;
  for (const word of left) if (right.has(word)) shared += 1;
  return shared / (left.size + right.size - shared);
}

const normalizeUrl = (value: string | null | undefined) =>
  (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\.git$/, "")
    .replace(/\/+$/, "");

/**
 * Moves a project into the review queue. Duplicate signals never reject a
 * project automatically — they are attached as a warning for admin review.
 */
export const submitProjectForReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { projectId: string }) =>
    z.object({ projectId: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: project, error } = await supabase
      .from("student_projects")
      .select("*")
      .eq("id", data.projectId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!project) throw new Error("Project not found.");

    const missing: string[] = [];
    if (!project.title || project.title.trim().length < 6) missing.push("project title");
    if (!project.description || project.description.trim().length < 20)
      missing.push("project description");
    if (!project.branch) missing.push("branch");
    if (!project.category) missing.push("project category");
    if (missing.length > 0) {
      return { ok: false as const, missing, duplicates: [] as DuplicateMatch[] };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [{ data: others }, { data: myFiles }] = await Promise.all([
      supabaseAdmin
        .from("student_projects")
        .select("id, title, description, problem_statement, github_url, user_id, review_status, visibility")
        .neq("id", project.id)
        .eq("review_status", "published")
        .in("visibility", ["public", "unlisted"])
        .limit(2000),
      supabaseAdmin
        .from("project_files")
        .select("fingerprint")
        .eq("project_id", project.id)
        .eq("user_id", userId),
    ]);

    // Defense in depth: only publicly visible projects may appear in duplicate results.
    const publicOthers = (others ?? []).filter(isPublicDuplicateCandidate);
    const publicProjectIds = publicOthers.map((other) => other.id);
    const publicProjectOwners = new Map(publicOthers.map((other) => [other.id, other.user_id] as const));

    const fingerprints = (myFiles ?? [])
      .map((f) => f.fingerprint)
      .filter((f): f is string => Boolean(f));

    const fileMatches = fingerprints.length && publicProjectIds.length
      ? (
          await supabaseAdmin
            .from("project_files")
            .select("project_id, fingerprint, user_id")
            .in("fingerprint", fingerprints)
            .in("project_id", publicProjectIds)
            .neq("project_id", project.id)
        ).data?.filter((file) => isProjectFileOwnedByProject(file, publicProjectOwners)) ?? []
      : [];

    const duplicates: DuplicateMatch[] = [];
    const push = (match: DuplicateMatch) => {
      if (!duplicates.some((d) => d.project_id === match.project_id && d.reason === match.reason))
        duplicates.push(match);
    };

    for (const other of publicOthers) {
      const titleScore = similarity(project.title, other.title);
      const descScore = similarity(project.description, other.description);
      const contentScore = similarity(
        `${project.description ?? ""} ${project.problem_statement ?? ""}`,
        `${other.description ?? ""} ${other.problem_statement ?? ""}`,
      );

      if (titleScore >= 0.7)
        push({ project_id: other.id, title: other.title, reason: "Very similar title", score: titleScore });
      if (descScore >= 0.6)
        push({
          project_id: other.id,
          title: other.title,
          reason: "Very similar description",
          score: descScore,
        });
      else if (contentScore >= 0.65)
        push({
          project_id: other.id,
          title: other.title,
          reason: "Very similar project content",
          score: contentScore,
        });
      if (
        project.github_url &&
        other.github_url &&
        normalizeUrl(project.github_url) === normalizeUrl(other.github_url)
      )
        push({ project_id: other.id, title: other.title, reason: "Same GitHub link", score: 1 });

      if (fileMatches.some((f) => f.project_id === other.id))
        push({ project_id: other.id, title: other.title, reason: "Same uploaded file", score: 1 });
    }

    const top = duplicates.sort((a, b) => b.score - a.score).slice(0, 5);

    const { error: updateError } = await supabase
      .from("student_projects")
      .update({
        review_status: "submitted",
        submitted_at: new Date().toISOString(),
        review_note: null,
        duplicate_warning: top.length > 0 ? JSON.parse(JSON.stringify({ checked_at: new Date().toISOString(), matches: top })) : null,
      })
      .eq("id", project.id)
      .eq("user_id", userId);

    if (updateError) throw new Error(updateError.message);

    return { ok: true as const, missing: [], duplicates: top };
  });
