import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const ONBOARDING_BRANCHES = [
  { slug: "cse", label: "CSE" },
  { slug: "ece", label: "ECE" },
  { slug: "eee", label: "EEE" },
  { slug: "mechanical", label: "Mech" },
  { slug: "civil", label: "Civil" },
  { slug: "it", label: "IT" },
  { slug: "other", label: "Other" },
];

/** Shows once after sign-in when the student's branch/college/location is missing. */
export function ProfileOnboarding() {
  const { user, setBranch } = useAuth();
  const [open, setOpen] = useState(false);
  const [branch, setB] = useState("");
  const [college, setCollege] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) {
      setOpen(false);
      return;
    }
    let cancelled = false;
    void supabase
      .from("profiles")
      .select("branch, college, city, state")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        if (data?.branch) setB(ONBOARDING_BRANCHES.some((b) => b.slug === data.branch) ? data.branch : "other");
        setOpen(!data || !data.college || !data.state);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const save = async () => {
    if (!user || !branch || !college.trim() || !state.trim()) {
      toast.error("Please choose a branch and fill in college and state.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      branch,
      college: college.trim().slice(0, 120),
      city: city.trim().slice(0, 80) || null,
      state: state.trim().slice(0, 80),
    });
    setBusy(false);
    if (error) {
      toast.error("Could not save. Please try again.");
      return;
    }
    setBranch(branch);
    setOpen(false);
    toast.success("Profile saved");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="night-sky max-w-md border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl">🌙 Tell us about you</DialogTitle>
          <DialogDescription>We use this to show opportunities near you.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Branch</Label>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {ONBOARDING_BRANCHES.map((b) => (
                <button
                  key={b.slug}
                  type="button"
                  onClick={() => setB(b.slug)}
                  className={`rounded-xl border px-2 py-2 text-sm font-semibold transition-colors ${
                    branch === b.slug ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-accent"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ob-college">College name</Label>
            <Input id="ob-college" value={college} onChange={(e) => setCollege(e.target.value)} placeholder="Your college" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ob-city">City</Label>
              <Input id="ob-city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ob-state">State</Label>
              <Input id="ob-state" value={state} onChange={(e) => setState(e.target.value)} placeholder="State" />
            </div>
          </div>
          <Button className="w-full" onClick={save} disabled={busy}>
            {busy ? "Saving…" : "Save and continue"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
