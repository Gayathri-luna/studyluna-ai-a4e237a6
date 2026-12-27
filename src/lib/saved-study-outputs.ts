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

function storageKey(userId: string | null): string | null {
  return userId ? `${KEY}:${userId}` : null;
}
const EVENT = "studyluna-saved-outputs-change";
const MAX_OUTPUTS = 100;

export function loadSavedOutputs(userId: string | null): SavedStudyOutput[] {
  const key = storageKey(userId);
  if (typeof window === "undefined" || !key) return [];
  try {
    const raw = window.localStorage.getItem(key);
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

function persist(userId: string | null, outputs: SavedStudyOutput[]) {
  const key = storageKey(userId);
  if (typeof window === "undefined" || !key) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(outputs.slice(0, MAX_OUTPUTS)));
  } catch {
    // Keep the chat usable if browser storage is unavailable or full.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function saveStudyOutput(output: Omit<SavedStudyOutput, "createdAt">, userId: string | null) {
  if (!userId) return;
  const existing = loadSavedOutputs(userId).filter((item) => item.id !== output.id);
  persist(userId, [{ ...output, createdAt: Date.now() }, ...existing]);
}

export function removeSavedOutput(id: string, userId: string | null) {
  if (!userId) return;
  persist(userId, loadSavedOutputs(userId).filter((item) => item.id !== id));
}

export function useSavedOutputs(userId: string | null) {
  const [snapshot, setSnapshot] = useState<{ userId: string | null; outputs: SavedStudyOutput[] }>({ userId: null, outputs: [] });
  useEffect(() => {
    const refresh = () => setSnapshot({ userId, outputs: loadSavedOutputs(userId) });
    refresh();
    window.addEventListener(EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [userId]);
  const remove = useCallback((id: string) => removeSavedOutput(id, userId), [userId]);
  // Never render the previous account's snapshot while an account switch is settling.
  const outputs = snapshot.userId === userId ? snapshot.outputs : [];
  return { outputs, remove };
}
