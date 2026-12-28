import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  branch: string | null;
  branchReady: boolean;
  setBranch: (slug: string) => void;
}

const AuthContext = createContext<AuthValue>({
  session: null,
  user: null,
  loading: true,
  branch: null,
  branchReady: false,
  setBranch: () => {},
});

const BRANCH_KEY = "luna-branch";
const branchStorageKey = (userId: string | null) => `${BRANCH_KEY}:${userId ?? "guest"}`;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [branch, setBranchState] = useState<string | null>(null);
  const [branchReady, setBranchReady] = useState(false);

  useEffect(() => {
    setBranchState(localStorage.getItem(branchStorageKey(null)));

    let settled = false;
    const settle = (next: Session | null, from: "event" | "initial") => {
      // Single source of truth: the first resolved value wins for `loading`,
      // later auth events still update the session.
      if (from === "event" || !settled) {
        setBranchReady(false);
        setSession(next);
      }
      settled = true;
      setLoading(false);
    };

    const { data } = supabase.auth.onAuthStateChange((_event, next) => settle(next, "event"));

    // Safety net: never let the UI hang on a stalled session check.
    const timeout = setTimeout(() => {
      if (!settled) {
        console.warn("[auth] Session check timed out after 5s; continuing signed-out.");
        settled = true;
        setLoading(false);
      }
    }, 5000);

    void supabase.auth.getSession().then(
      ({ data: result, error }) => {
        if (error) console.error("[auth] getSession error:", error);
        settle(result?.session ?? null, "initial");
        settled = true;
        setLoading(false);
      },
      (error: unknown) => {
        console.error("[auth] getSession failed:", error);
        settled = true;
        setLoading(false);
      },
    );

    return () => {
      clearTimeout(timeout);
      data.subscription.unsubscribe();
    };
  }, []);


  const userId = session?.user.id ?? null;

  useEffect(() => {
    if (loading) {
      setBranchReady(false);
      return;
    }
    if (!userId) {
      setBranchState(localStorage.getItem(branchStorageKey(null)));
      setBranchReady(true);
      return;
    }
    setBranchState(null);
    setBranchReady(false);
    let cancelled = false;
    const storageKey = branchStorageKey(userId);
    void supabase
      .from("profiles")
      .select("branch")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        if (data?.branch) {
          localStorage.setItem(storageKey, data.branch);
          setBranchState(data.branch);
          setBranchReady(true);
          return;
        }
        const stored = localStorage.getItem(storageKey);
        setBranchState(stored);
        if (stored) {
          void supabase.from("profiles").update({ branch: stored }).eq("id", userId);
        }
        setBranchReady(true);
      }, (error: unknown) => {
        if (cancelled) return;
        console.error("[auth] profile branch lookup failed:", error);
        setBranchReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, loading]);

  const value = useMemo<AuthValue>(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      branch,
      branchReady,
      setBranch: (slug: string) => {
        localStorage.setItem(branchStorageKey(userId), slug);
        setBranchState(slug);
        if (userId) void supabase.from("profiles").update({ branch: slug }).eq("id", userId);
      },
    }),
    [session, loading, branch, branchReady, userId],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
