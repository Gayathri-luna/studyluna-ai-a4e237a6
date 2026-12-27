import { useCallback, useEffect, useState } from "react";

export interface SavedStudyOutput {
  id: string;
  threadId: string;
  title: string;
  content: string;
  mode: string;
  createdAt: number;
}

const KEY = "studyluna-saved-outputs-v1";
const EVENT = "studyluna-saved-outputs-change";
const MAX_OUTPUTS = 100;

export function loadSavedOutputs(): SavedStudyOutput[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is SavedStudyOutput =>
      Boolean(item && typeof item.id === "string" && typeof item.content === "string" &&
        typeof item.title === "string" && typeof item.threadId === "string" &&
        typeof item.createdAt === "number"),
    ).sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

function persist(outputs: SavedStudyOutput[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(outputs.slice(0, MAX_OUTPUTS)));
  } catch {
    // Keep the chat usable if browser storage is unavailable or full.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function saveStudyOutput(output: Omit<SavedStudyOutput, "createdAt">) {
  const existing = loadSavedOutputs().filter((item) => item.id !== output.id);
  persist([{ ...output, createdAt: Date.now() }, ...existing]);
}

export function removeSavedOutput(id: string) {
  persist(loadSavedOutputs().filter((item) => item.id !== id));
}

export function useSavedOutputs() {
  const [outputs, setOutputs] = useState<SavedStudyOutput[]>([]);
  useEffect(() => {
    const refresh = () => setOutputs(loadSavedOutputs());
    refresh();
    window.addEventListener(EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  const remove = useCallback((id: string) => removeSavedOutput(id), []);
  return { outputs, remove };
}
