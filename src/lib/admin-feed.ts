import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Opportunity, Podcast, Skill } from "@/lib/feed";

/** Admin desk data. RLS policies already restrict all writes to admins. */

export interface OpportunityInput {
  title: string;
  type: string;
  branches: string[];
  city: string;
  state: string;
  deadline: string;
  link: string;
  description: string;
  required_skills: string[];
  source_verified: boolean;
  source_name: string;
  remote: boolean;
  approved: boolean;
}

export interface PodcastInput {
  title: string;
  description: string;
  category: string;
  youtube_url: string;
  channel_name: string;
  audio_url: string;
  source_url: string;
  published: boolean;
}

export interface SkillInput {
  name: string;
  category: string;
  description: string;
  published: boolean;
}

const emptyToNull = (value: string) => {
  const t = value.trim();
  return t === "" ? null : t;
};

export function toOpportunityRow(input: OpportunityInput) {
  return {
    title: input.title.trim(),
    type: input.type,
    branches: input.branches,
    city: emptyToNull(input.city),
    state: emptyToNull(input.state),
    deadline: input.deadline,
    link: input.link.trim(),
    description: emptyToNull(input.description),
    required_skills: input.required_skills,
    source_verified: input.source_verified,
    source_name: emptyToNull(input.source_name),
    remote: input.remote,
    approved: input.approved,
  };
}

export function toPodcastRow(input: PodcastInput) {
  return {
    title: input.title.trim(),
    description: emptyToNull(input.description),
    category: input.category,
    youtube_url: input.youtube_url.trim(),
    channel_name: emptyToNull(input.channel_name),
    audio_url: emptyToNull(input.audio_url),
    source_url: emptyToNull(input.source_url),
    published: input.published,
  };
}

export function toSkillRow(input: SkillInput) {
  return {
    name: input.name.trim(),
    category: emptyToNull(input.category),
    description: emptyToNull(input.description),
    published: input.published,
  };
}

export function useAdminList<T extends { id: string }>(table: "opportunities" | "podcasts" | "skills", enabled: boolean) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(enabled);

  const reload = useCallback(async () => {
    if (!enabled) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const order = table === "opportunities" ? { column: "deadline", ascending: true } : { column: "created_at", ascending: false };
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .order(order.column, { ascending: order.ascending });
    if (!error) setItems((data ?? []) as unknown as T[]);
    setLoading(false);
  }, [table, enabled]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { items, loading, reload };
}

export const createOpportunity = (input: OpportunityInput) =>
  supabase.from("opportunities").insert(toOpportunityRow(input));
export const updateOpportunity = (id: string, input: OpportunityInput) =>
  supabase.from("opportunities").update(toOpportunityRow(input)).eq("id", id);
export const deleteOpportunity = (id: string) =>
  supabase.from("opportunities").delete().eq("id", id);
export const setOpportunityApproved = (id: string, approved: boolean) =>
  supabase.from("opportunities").update({ approved }).eq("id", id);

export const createPodcast = (input: PodcastInput) =>
  supabase.from("podcasts").insert(toPodcastRow(input));
export const updatePodcast = (id: string, input: PodcastInput) =>
  supabase.from("podcasts").update(toPodcastRow(input)).eq("id", id);
export const deletePodcast = (id: string) =>
  supabase.from("podcasts").delete().eq("id", id);
export const setPodcastPublished = (id: string, published: boolean) =>
  supabase.from("podcasts").update({ published }).eq("id", id);

export const createSkill = (input: SkillInput) =>
  supabase.from("skills").insert(toSkillRow(input));
export const updateSkill = (id: string, input: SkillInput) =>
  supabase.from("skills").update(toSkillRow(input)).eq("id", id);
export const deleteSkill = (id: string) =>
  supabase.from("skills").delete().eq("id", id);
export const setSkillPublished = (id: string, published: boolean) =>
  supabase.from("skills").update({ published }).eq("id", id);
