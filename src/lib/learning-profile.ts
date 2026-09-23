import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { subjects } from "@/data/subjects";
import { branches } from "@/data/branches";

/** The learning states a topic moves through. */
export const TOPIC_STATES = [
  { id: "not_started", label: "Not started", tone: "text-muted-foreground" },
  { id: "learning", label: "Learning", tone: "text-primary" },
  { id: "practicing", label: "Practising", tone: "text-primary" },
  { id: "weak", label: "Weak", tone: "text-destructive" },
  { id: "strong", label: "Strong", tone: "text-foreground" },
  { id: "mastered", label: "Mastered", tone: "text-foreground" },
] as const;

export type TopicState = (typeof TOPIC_STATES)[number]["id"];

export const stateLabel = (state: string) =>
  TOPIC_STATES.find((s) => s.id === state)?.label ?? "Not started";

export const ACADEMIC_YEARS = ["1st year", "2nd year", "3rd year", "4th year", "Graduated"] as const;
export const LEARNING_LEVELS = [
  { id: "beginner", label: "Beginner — building fundamentals" },
  { id: "intermediate", label: "Intermediate — comfortable with basics" },
  { id: "advanced", label: "Advanced — going deep" },
] as const;
export const ANSWER_STYLES = [
  { id: "simple", label: "Simple and short" },
  { id: "balanced", label: "Balanced" },
  { id: "detailed", label: "Detailed with steps" },
] as const;

export type StudentProfile = {
  branch: string | null;
  academicYear: string | null;
  currentSubjects: string[];
  learningLevel: string;
  careerInterests: string[];
  weakTopics: string[];
  answerStyle: string;
};

export const EMPTY_PROFILE: StudentProfile = {
  branch: null,
  academicYear: null,
  currentSubjects: [],
  learningLevel: "beginner",
  careerInterests: [],
  weakTopics: [],
  answerStyle: "balanced",
};

type ProfileRow = {
  branch: string | null;
  academic_year: string | null;
  current_subjects: string[] | null;
  learning_level: string | null;
  career_interests: string[] | null;
  weak_topics: string[] | null;
  answer_style: string | null;
};

const fromRow = (row: ProfileRow): StudentProfile => ({
  branch: row.branch,
  academicYear: row.academic_year,
  currentSubjects: row.current_subjects ?? [],
  learningLevel: row.learning_level ?? "beginner",
  careerInterests: row.career_interests ?? [],
  weakTopics: row.weak_topics ?? [],
  answerStyle: row.answer_style ?? "balanced",
});

/** Cached copy so the chat can attach context without waiting for a round trip. */
const PROFILE_CACHE_KEY = "studyluna-learning-profile";

export function cachedProfile(): StudentProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_CACHE_KEY);
    return raw ? ({ ...EMPTY_PROFILE, ...(JSON.parse(raw) as StudentProfile) }) : null;
  } catch {
    return null;
  }
}

function cacheProfile(profile: StudentProfile) {
  try {
    window.localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile));
  } catch {
    /* storage full or blocked — context is optional */
  }
}

export function useStudentProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<StudentProfile>(() => cachedProfile() ?? EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void supabase
      .from("student_profiles")
      .select("branch, academic_year, current_subjects, learning_level, career_interests, weak_topics, answer_style")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        if (data) {
          const next = fromRow(data as ProfileRow);
          setProfile(next);
          cacheProfile(next);
        }
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const save = useCallback(
    async (next: StudentProfile) => {
      setProfile(next);
      cacheProfile(next);
      if (!user) return { ok: false as const, error: "Sign in to save your learning profile." };
      setSaving(true);
      const { error } = await supabase.from("student_profiles").upsert({
        user_id: user.id,
        branch: next.branch,
        academic_year: next.academicYear,
        current_subjects: next.currentSubjects,
        learning_level: next.learningLevel,
        career_interests: next.careerInterests,
        weak_topics: next.weakTopics,
        answer_style: next.answerStyle,
      });
      setSaving(false);
      return error ? { ok: false as const, error: error.message } : { ok: true as const };
    },
    [user],
  );

  return { profile, setProfile, save, loading, saving, signedIn: Boolean(user) };
}

export type TopicProgressRow = {
  id: string;
  subject_slug: string;
  subject_name: string;
  topic: string;
  state: TopicState;
  practice_count: number;
  last_studied_at: string;
};

export function useTopicProgress() {
  const { user } = useAuth();
  const [rows, setRows] = useState<TopicProgressRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!user) {
      setRows([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error: queryError } = await supabase
      .from("topic_progress")
      .select("id, subject_slug, subject_name, topic, state, practice_count, last_studied_at")
      .eq("user_id", user.id)
      .order("last_studied_at", { ascending: false });
    setRows((data ?? []) as TopicProgressRow[]);
    setError(queryError ? "Could not load your topic progress." : null);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const setState = useCallback(
    async (subjectSlug: string, subjectName: string, topic: string, state: TopicState) => {
      if (!user) return;
      setRows((prev) => {
        const existing = prev.find((r) => r.subject_slug === subjectSlug && r.topic === topic);
        if (existing) {
          return prev.map((r) => (r === existing ? { ...r, state } : r));
        }
        return [
          {
            id: `local-${subjectSlug}-${topic}`,
            subject_slug: subjectSlug,
            subject_name: subjectName,
            topic,
            state,
            practice_count: 0,
            last_studied_at: new Date().toISOString(),
          },
          ...prev,
        ];
      });
      const { error: upsertError } = await supabase.from("topic_progress").upsert(
        {
          user_id: user.id,
          subject_slug: subjectSlug,
          subject_name: subjectName,
          topic,
          state,
          last_studied_at: new Date().toISOString(),
        },
        { onConflict: "user_id,subject_slug,topic" },
      );
      if (upsertError) setError("Could not save that change. Try again.");
      else void reload();
    },
    [user, reload],
  );

  return { rows, loading, error, reload, setState, signedIn: Boolean(user) };
}

/** Subjects that match the student's branch, used for the knowledge map. */
export function subjectsForProfile(profile: StudentProfile) {
  const branch = profile.branch ? branches.find((b) => b.slug === profile.branch) : null;
  const short = branch?.short ?? "";
  const matching = subjects.filter(
    (subject) =>
      subject.branches.some((b) => b === "Core (All Branches)") ||
      (short && subject.branches.some((b) => b.toLowerCase() === short.toLowerCase())),
  );
  const chosen = subjects.filter((subject) => profile.currentSubjects.includes(subject.slug));
  const merged = [...chosen, ...matching.filter((s) => !profile.currentSubjects.includes(s.slug))];
  return merged;
}

type Recommendation = { title: string; reason: string; action: string; subjectSlug: string; topic: string };

/** Picks what to study next: weak topics first, then unstarted prerequisites. */
export function useRecommendations(profile: StudentProfile, rows: TopicProgressRow[]) {
  return useMemo<Recommendation[]>(() => {
    const byKey = new Map(rows.map((r) => [`${r.subject_slug}::${r.topic}`, r]));
    const list = subjectsForProfile(profile).slice(0, 8);
    const out: Recommendation[] = [];

    for (const row of rows.filter((r) => r.state === "weak").slice(0, 3)) {
      out.push({
        title: `Practise ${row.topic}`,
        reason: `${row.topic} in ${row.subject_name || row.subject_slug} is still weak.`,
        action: `Give me 5 practice problems on ${row.topic} with step-by-step solutions.`,
        subjectSlug: row.subject_slug,
        topic: row.topic,
      });
    }

    for (const subject of list) {
      for (const topic of subject.topics) {
        if (out.length >= 6) break;
        const existing = byKey.get(`${subject.slug}::${topic}`);
        if (existing && existing.state !== "not_started") continue;
        const earlier = subject.topics.slice(0, subject.topics.indexOf(topic));
        const missing = earlier.filter((t) => {
          const state = byKey.get(`${subject.slug}::${t}`)?.state;
          return !state || state === "not_started" || state === "weak";
        });
        out.push({
          title: `Learn ${topic}`,
          reason:
            missing.length > 0
              ? `Comes after ${missing[0]} in ${subject.name} — build that first if it feels shaky.`
              : `Next topic in ${subject.name}.`,
          action: `Explain ${topic} from ${subject.name} for a ${profile.learningLevel} student, with an example.`,
          subjectSlug: subject.slug,
          topic,
        });
      }
      if (out.length >= 6) break;
    }

    return out.slice(0, 6);
  }, [profile, rows]);
}

/** Short context block the chat attaches so answers match the student. */
export function profileContext(profile: StudentProfile | null, rows: TopicProgressRow[] = []) {
  if (!profile) return null;
  const branch = profile.branch ? branches.find((b) => b.slug === profile.branch)?.name : null;
  const subjectNames = profile.currentSubjects
    .map((slug) => subjects.find((s) => s.slug === slug)?.name)
    .filter(Boolean);
  const weak = [
    ...new Set([...profile.weakTopics, ...rows.filter((r) => r.state === "weak").map((r) => r.topic)]),
  ].slice(0, 10);
  const strong = rows
    .filter((r) => r.state === "strong" || r.state === "mastered")
    .map((r) => r.topic)
    .slice(0, 10);

  const parts = [
    branch ? `Branch: ${branch}` : null,
    profile.academicYear ? `Academic year: ${profile.academicYear}` : null,
    subjectNames.length ? `Current subjects: ${subjectNames.join(", ")}` : null,
    `Learning level: ${profile.learningLevel}`,
    `Preferred answer style: ${profile.answerStyle}`,
    profile.careerInterests.length ? `Career interests: ${profile.careerInterests.join(", ")}` : null,
    weak.length ? `Weak topics: ${weak.join(", ")}` : null,
    strong.length ? `Already strong: ${strong.join(", ")}` : null,
  ].filter(Boolean);

  return parts.length ? parts.join("\n") : null;
}
