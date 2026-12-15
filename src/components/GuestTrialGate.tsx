import { Link } from "@tanstack/react-router";
import { LogIn } from "lucide-react";

/** Chat is available only after signing in; keep the reason and next action visible. */
export function GuestTrialGate() {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
      <p className="text-foreground">Sign in or create a free account to chat with StudyLuna.ai.</p>
      <Link
        to="/auth"
        search={{ redirect: "/luna-ai" }}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground"
      >
        <LogIn className="h-4 w-4" /> Sign in or sign up
      </Link>
    </div>
  );
}
