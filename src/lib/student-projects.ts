import { useCallback, useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import type { Tables } from "@/integrations/supabase/types";

export type StudentProject = Tables<"student_projects">;
export type ProjectFile = Tables<"project_files">;
export type ProjectComment = Tables<"project_comments">;

export const BUCKET = "student-projects";

export const PROJECT_TYPES = [
  { value: "mini", label: "Mini Project" },
  { value: "major", label: "Major Project" },
  { value: "academic", label: "Academic Project" },
  { value: "personal", label: "Personal Learning Project" },
] as const;

export const PROJECT_STATUSES = [
  { value: "idea", label: "Idea" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
] as const;

export const VISIBILITIES = [
  { value: "private", label: "Private", hint: "Only you can see it." },
  { value: "unlisted", label: "Unlisted", hint: "Anyone with the link, once approved." },
  { value: "public", label: "Public", hint: "Shown in the gallery, once approved." },
] as const;

export const REVIEW_LABELS: Record<string, string> = {
  draft: "Draft",
  submitted: "Submitted",
  under_review: "Under Review",
  changes_requested: "Changes requested",
  rejected: "Rejected",
  approved: "Approved",
  published: "Published",
  hidden: "Hidden",
};

export const CATEGORIES = [
  "Embedded Systems",
  "IoT",
  "Web Development",
  "Mobile App",
  "AI & Machine Learning",
  "Data Science",
  "Robotics",
  "Power & Energy",
  "Mechanical Design",
  "Civil & Structures",
  "Biomedical",
  "Cybersecurity",
  "Cloud & DevOps",
  "Other",
] as const;

export const YEARS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Semester 1",
  "Semester 2",
  "Semester 3",
  "Semester 4",
  "Semester 5",
  "Semester 6",
  "Semester 7",
  "Semester 8",
  "Diploma",
  "Post Graduate",
] as const;

export const ANONYMOUS_NAME = "Anonymous Student";

/** Removes HTML/markup and control characters — stored and rendered as plain text only. */
export function sanitizeText(value: string, max = 6000): string {
  return value
    .replace(/<[^>]*>/g, " ")
    // eslint-disable-next-line no-control-regex -- intentionally strips C0 control characters from untrusted text.
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .trim()
    .slice(0, max);
}

/** Splits a comma/newline separated field into a clean list. */
export const toList = (value: string, max = 40): string[] =>
  value
    .split(/[,\n]/)
    .map((item) => sanitizeText(item, 160))
    .filter(Boolean)
    .slice(0, max);

const httpsUrl = (host?: RegExp) =>
  z
    .string()
    .trim()
    .max(300)
    .refine((value) => {
      if (!value) return true;
      try {
        const url = new URL(value);
        if (url.protocol !== "https:") return false;
        return host ? host.test(url.hostname) : true;
      } catch {
        return false;
      }
    }, "Enter a full https:// link")
    .optional()
    .or(z.literal(""));

export const projectSchema = z.object({
  title: z.string().trim().min(6, "Give your project a clear title").max(140),
  display_name: z.string().trim().max(60).optional().or(z.literal("")),
  anonymous: z.boolean(),
  branch: z.string().trim().max(80),
  year_semester: z.string().trim().max(40),
  category: z.string().trim().max(60),
  project_type: z.enum(["mini", "major", "academic", "personal"]),
  problem_statement: z.string().trim().max(1500).optional().or(z.literal("")),
  description: z.string().trim().min(20, "Describe your project in a few sentences").max(6000),
  technologies: z.string().trim().max(1000).optional().or(z.literal("")),
  components: z.string().trim().max(1000).optional().or(z.literal("")),
  steps: z.string().trim().max(6000).optional().or(z.literal("")),
  expected_result: z.string().trim().max(1500).optional().or(z.literal("")),
  final_result: z.string().trim().max(1500).optional().or(z.literal("")),
  github_url: httpsUrl(/(^|\.)(github\.com|gitlab\.com|bitbucket\.org)$/),
  demo_video_url: httpsUrl(/(^|\.)(youtube\.com|youtu\.be|vimeo\.com|drive\.google\.com|loom\.com)$/),
  project_status: z.enum(["idea", "in_progress", "completed"]),
  visibility: z.enum(["private", "unlisted", "public"]),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;

export const emptyProjectForm: ProjectFormValues = {
  title: "",
  display_name: "",
  anonymous: false,
  branch: "",
  year_semester: "",
  category: "",
  project_type: "mini",
  problem_statement: "",
  description: "",
  technologies: "",
  components: "",
  steps: "",
  expected_result: "",
  final_result: "",
  github_url: "",
  demo_video_url: "",
  project_status: "in_progress",
  visibility: "public",
};

export function formFromProject(project: StudentProject): ProjectFormValues {
  return {
    title: project.title,
    display_name: project.display_name ?? "",
    anonymous: project.anonymous,
    branch: project.branch ?? "",
    year_semester: project.year_semester ?? "",
    category: project.category ?? "",
    project_type: project.project_type as ProjectFormValues["project_type"],
    problem_statement: project.problem_statement ?? "",
    description: project.description ?? "",
    technologies: (project.technologies ?? []).join(", "),
    components: (project.components ?? []).join(", "),
    steps: (project.steps ?? []).join("\n"),
    expected_result: project.expected_result ?? "",
    final_result: project.final_result ?? "",
    github_url: project.github_url ?? "",
    demo_video_url: project.demo_video_url ?? "",
    project_status: project.project_status as ProjectFormValues["project_status"],
    visibility: project.visibility as ProjectFormValues["visibility"],
  };
}

/** Maps validated form values to a database row payload, sanitising every text field. */
export function rowFromForm(values: ProjectFormValues) {
  return {
    title: sanitizeText(values.title, 140),
    display_name: values.anonymous ? null : sanitizeText(values.display_name ?? "", 60) || null,
    anonymous: values.anonymous,
    branch: sanitizeText(values.branch, 80) || null,
    year_semester: sanitizeText(values.year_semester, 40) || null,
    category: sanitizeText(values.category, 60) || null,
    project_type: values.project_type,
    problem_statement: sanitizeText(values.problem_statement ?? "", 1500) || null,
    description: sanitizeText(values.description, 6000),
    technologies: toList(values.technologies ?? ""),
    components: toList(values.components ?? ""),
    steps: (values.steps ?? "")
      .split("\n")
      .map((s) => sanitizeText(s, 400))
      .filter(Boolean)
      .slice(0, 60),
    expected_result: sanitizeText(values.expected_result ?? "", 1500) || null,
    final_result: sanitizeText(values.final_result ?? "", 1500) || null,
    github_url: (values.github_url ?? "").trim() || null,
    demo_video_url: (values.demo_video_url ?? "").trim() || null,
    project_status: values.project_status,
    visibility: values.visibility,
  };
}

/** The name shown publicly — never an email or account id. */
export const publicAuthor = (project: Pick<StudentProject, "anonymous" | "display_name">) =>
  project.anonymous || !project.display_name ? ANONYMOUS_NAME : project.display_name;

/* ---------------------------------- files --------------------------------- */

export const FILE_RULES = {
  report: {
    label: "Report / documentation",
    accept: ".pdf,.doc,.docx,.ppt,.pptx",
    maxBytes: 15 * 1024 * 1024,
    mimes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ],
  },
  image: {
    label: "Project images",
    accept: ".png,.jpg,.jpeg,.webp",
    maxBytes: 8 * 1024 * 1024,
    mimes: ["image/png", "image/jpeg", "image/webp"],
  },
  diagram: {
    label: "Diagrams / circuits",
    accept: ".png,.jpg,.jpeg,.webp,.pdf",
    maxBytes: 8 * 1024 * 1024,
    mimes: ["image/png", "image/jpeg", "image/webp", "application/pdf"],
  },
} as const;

export type FileKind = keyof typeof FILE_RULES;

export function validateFile(kind: FileKind, file: File): string | null {
  const rule = FILE_RULES[kind];
  if (!rule.mimes.includes(file.type as never)) {
    return `${file.name}: only ${rule.accept.replaceAll(".", "").replaceAll(",", ", ")} files are allowed here.`;
  }
  if (file.size > rule.maxBytes) {
    return `${file.name}: too large (limit ${Math.round(rule.maxBytes / (1024 * 1024))} MB).`;
  }
  return null;
}

async function fingerprint(file: File): Promise<string | null> {
  try {
    const buffer = await file.arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return null;
  }
}

const safeName = (name: string) => name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);

export async function uploadProjectFile(opts: {
  userId: string;
  projectId: string;
  kind: FileKind;
  file: File;
}) {
  const error = validateFile(opts.kind, opts.file);
  if (error) throw new Error(error);

  const path = `${opts.userId}/${opts.projectId}/${opts.kind}-${Date.now()}-${safeName(opts.file.name)}`;
  const upload = await supabase.storage.from(BUCKET).upload(path, opts.file, {
    contentType: opts.file.type,
    upsert: false,
  });
  if (upload.error) throw upload.error;

  const insert = await supabase.from("project_files").insert({
    project_id: opts.projectId,
    user_id: opts.userId,
    kind: opts.kind,
    path,
    file_name: safeName(opts.file.name),
    mime_type: opts.file.type,
    size_bytes: opts.file.size,
    fingerprint: await fingerprint(opts.file),
  });
  if (insert.error) {
    await supabase.storage.from(BUCKET).remove([path]);
    throw insert.error;
  }
}

export async function removeProjectFile(file: ProjectFile) {
  await supabase.storage.from(BUCKET).remove([file.path]);
  const { error } = await supabase.from("project_files").delete().eq("id", file.id);
  if (error) throw error;
}

/** Short-lived read link for a stored file (the bucket itself stays private). */
export async function signedFileUrl(path: string, seconds = 900) {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, seconds);
  if (error) return null;
  return data.signedUrl;
}

export function useProjectFiles(projectId: string | undefined) {
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!projectId) {
      setFiles([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("project_files")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true });
    if (err) setError(err.message);
    setFiles(data ?? []);
    setLoading(false);
  }, [projectId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { files, loading, error, reload };
}

/* --------------------------------- queries -------------------------------- */

export function useMyProjects() {
  const { user, loading: authLoading } = useAuth();
  const [projects, setProjects] = useState<StudentProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!user) {
      setProjects([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("student_projects")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });
    if (err) setError(err.message);
    setProjects(data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!authLoading) void reload();
  }, [authLoading, reload]);

  return { projects, loading: loading || authLoading, error, reload };
}

export interface GalleryFilters {
  search: string;
  branch: string;
  tech: string;
  type: string;
  status: string;
  sort: "latest" | "popular" | "completed";
}

export const defaultFilters: GalleryFilters = {
  search: "",
  branch: "all",
  tech: "all",
  type: "all",
  status: "all",
  sort: "latest",
};

export function useGalleryProjects() {
  const [projects, setProjects] = useState<StudentProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("student_projects")
      .select("*")
      .eq("review_status", "published")
      .eq("visibility", "public")
      .order("published_at", { ascending: false })
      .limit(200);
    if (err) setError(err.message);
    setProjects(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { projects, loading, error, reload };
}

export function filterProjects(projects: StudentProject[], filters: GalleryFilters) {
  const needle = filters.search.trim().toLowerCase();
  const filtered = projects.filter((p) => {
    if (filters.branch !== "all" && p.branch !== filters.branch) return false;
    if (filters.type !== "all" && p.project_type !== filters.type) return false;
    if (filters.status !== "all" && p.project_status !== filters.status) return false;
    if (
      filters.tech !== "all" &&
      !(p.technologies ?? []).some((t) => t.toLowerCase() === filters.tech.toLowerCase())
    )
      return false;
    if (!needle) return true;
    const haystack = [p.title, p.description, p.category, p.branch, ...(p.technologies ?? [])]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });

  return filtered.sort((a, b) => {
    if (filters.sort === "popular") return b.helpful_count - a.helpful_count;
    if (filters.sort === "completed") {
      const rank = (p: StudentProject) => (p.project_status === "completed" ? 0 : 1);
      return rank(a) - rank(b);
    }
    return (b.published_at ?? b.created_at).localeCompare(a.published_at ?? a.created_at);
  });
}

export function useTechOptions(projects: StudentProject[]) {
  return useMemo(
    () =>
      Array.from(new Set(projects.flatMap((p) => p.technologies ?? []).map((t) => t.trim())))
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b))
        .slice(0, 60),
    [projects],
  );
}

export function useProject(id: string) {
  const [project, setProject] = useState<StudentProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("student_projects")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (err) setError(err.message);
    setProject(data ?? null);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { project, loading, error, reload };
}

/* -------------------------------- mutations ------------------------------- */

export const createProject = (values: ProjectFormValues, userId: string) =>
  supabase
    .from("student_projects")
    .insert({ ...rowFromForm(values), user_id: userId, review_status: "draft" })
    .select("id")
    .single();

export const updateProject = (id: string, values: ProjectFormValues) =>
  supabase.from("student_projects").update(rowFromForm(values)).eq("id", id);

export const deleteProject = (id: string) =>
  supabase.from("student_projects").delete().eq("id", id);

export const setVisibility = (id: string, visibility: string) =>
  supabase.from("student_projects").update({ visibility }).eq("id", id);

/* ------------------------- gallery interactions --------------------------- */

export function useHelpfulVote(project: StudentProject | null, onChange: () => void) {
  const { user } = useAuth();
  const [voted, setVoted] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user || !project) {
      setVoted(false);
      return;
    }
    let cancelled = false;
    void supabase
      .from("project_votes")
      .select("id")
      .eq("project_id", project.id)
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setVoted(Boolean(data));
      });
    return () => {
      cancelled = true;
    };
  }, [user, project]);

  const toggle = useCallback(async () => {
    if (!user || !project || busy) return;
    setBusy(true);
    if (voted) {
      await supabase
        .from("project_votes")
        .delete()
        .eq("project_id", project.id)
        .eq("user_id", user.id);
      setVoted(false);
    } else {
      await supabase.from("project_votes").insert({ project_id: project.id, user_id: user.id });
      setVoted(true);
    }
    setBusy(false);
    onChange();
  }, [user, project, voted, busy, onChange]);

  return { voted, busy, toggle, signedIn: Boolean(user) };
}

export function useComments(projectId: string) {
  const [comments, setComments] = useState<ProjectComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("project_comments")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false })
      .limit(100);
    if (err) setError(err.message);
    setComments(data ?? []);
    setLoading(false);
  }, [projectId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { comments, loading, error, reload };
}

export const addComment = (projectId: string, userId: string, body: string, name: string) =>
  supabase.from("project_comments").insert({
    project_id: projectId,
    user_id: userId,
    body: sanitizeText(body, 1200),
    author_name: sanitizeText(name, 60) || ANONYMOUS_NAME,
  });

export const reportProject = (
  projectId: string,
  reporterId: string,
  reason: string,
  details: string,
) =>
  supabase.from("project_reports").insert({
    project_id: projectId,
    reporter_id: reporterId,
    reason: sanitizeText(reason, 120),
    details: sanitizeText(details, 1000) || null,
  });

export const REPORT_REASONS = [
  "Copied or plagiarised work",
  "Contains personal information",
  "Misleading or false content",
  "Inappropriate content",
  "Broken or unsafe links",
  "Other",
] as const;
