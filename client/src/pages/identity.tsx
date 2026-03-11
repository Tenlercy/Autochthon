import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Compass, Hammer, Layers3, Link2, Sparkles, Target } from "lucide-react";
import type { IdentityProfile } from "@shared/identity";
import { useIdentity } from "@/hooks/use-identity";
import { useUser } from "@/hooks/use-user";

type Page = "home" | "frontier" | "identity" | "onboarding" | "agents" | "ideas" | "projects" | "artifacts" | "reviews";

const fieldConfig: Array<{
  key: keyof IdentityProfile;
  title: string;
  hint: string;
  icon: typeof Sparkles;
}> = [
  { key: "skills", title: "Transferable strengths", hint: "One item per line. These feed frontier and sprint recommendations.", icon: Sparkles },
  { key: "priorRoles", title: "Prior roles", hint: "Previous roles or hats that shape adjacency.", icon: Layers3 },
  { key: "projects", title: "Projects", hint: "Proof points, shipped work, or outcomes you can reference.", icon: Hammer },
  { key: "interests", title: "Interests", hint: "Topics or spaces you repeatedly pull toward.", icon: Compass },
  { key: "ambitionAreas", title: "Ambition areas", hint: "Paths you actively want to grow into.", icon: Target },
  { key: "proofAssets", title: "Proof assets", hint: "Links, portfolio items, or artifacts that support your position.", icon: Link2 },
  { key: "preferredArtifactTypes", title: "Preferred artifact types", hint: "Outputs you want the system to help you create.", icon: Sparkles },
];

function toMultiline(values: string[]) {
  return values.join("\n");
}

function fromMultiline(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function IdentityPage({ onNavigate }: { onNavigate?: (page: Page) => void }) {
  const { user, updateUser } = useUser();
  const { data, isLoading, updateIdentity } = useIdentity();
  const [headlineFields, setHeadlineFields] = useState({
    role: "",
    domain: "",
    self_desc: "",
    frontier: "",
    build: "",
  });
  const [profileValues, setProfileValues] = useState<Record<keyof IdentityProfile, string>>({
    skills: "",
    priorRoles: "",
    projects: "",
    interests: "",
    ambitionAreas: "",
    proofAssets: "",
    preferredArtifactTypes: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setHeadlineFields({
      role: user.role || "",
      domain: user.domain || "",
      self_desc: user.self_desc || "",
      frontier: user.frontier || "",
      build: user.build || "",
    });
  }, [user]);

  useEffect(() => {
    if (!data?.profile) return;
    setProfileValues({
      skills: toMultiline(data.profile.skills),
      priorRoles: toMultiline(data.profile.priorRoles),
      projects: toMultiline(data.profile.projects),
      interests: toMultiline(data.profile.interests),
      ambitionAreas: toMultiline(data.profile.ambitionAreas),
      proofAssets: toMultiline(data.profile.proofAssets),
      preferredArtifactTypes: toMultiline(data.profile.preferredArtifactTypes),
    });
  }, [data?.profile]);

  const summaryGroups = useMemo(
    () => [
      { label: "Recurring themes", items: data?.summary.recurringThemes ?? [] },
      { label: "Transferable strengths", items: data?.summary.transferableStrengths ?? [] },
      { label: "Ambition clusters", items: data?.summary.ambitionClusters ?? [] },
    ],
    [data?.summary],
  );

  async function handleSave() {
    setIsSaving(true);
    setMessage(null);
    try {
      await updateUser(headlineFields);
      await updateIdentity({
        skills: fromMultiline(profileValues.skills),
        priorRoles: fromMultiline(profileValues.priorRoles),
        projects: fromMultiline(profileValues.projects),
        interests: fromMultiline(profileValues.interests),
        ambitionAreas: fromMultiline(profileValues.ambitionAreas),
        proofAssets: fromMultiline(profileValues.proofAssets),
        preferredArtifactTypes: fromMultiline(profileValues.preferredArtifactTypes),
      });
      setMessage("Identity profile saved.");
    } catch (error) {
      setMessage("Could not save your identity profile.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading && !data) {
    return <div className="rounded-[28px] border border-white/[0.08] bg-white/[0.03] p-6 text-slate-400">Loading identity profile...</div>;
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/8 px-3 py-1.5">
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-cyan-300">Identity</span>
        </div>
        <h2 className="text-3xl font-semibold tracking-tight text-white">Calibrate the profile behind your frontier</h2>
        <p className="max-w-3xl text-sm leading-6 text-slate-400">
          This is the editable system-of-record for who you are, what you can leverage, and what kinds of proof-of-work the product should optimize toward.
        </p>
      </motion.div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <section className="rounded-[28px] border border-white/[0.08] bg-white/[0.03] p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">Core positioning</h3>
                <p className="mt-1 text-sm text-slate-500">These fields anchor the dashboard, frontier narrative, and sprint framing.</p>
              </div>
              <button
                onClick={() => onNavigate?.("frontier")}
                className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.08]"
              >
                Open frontier
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {[
                { key: "role", label: "Current role" },
                { key: "domain", label: "Primary domain" },
                { key: "frontier", label: "Current frontier" },
                { key: "build", label: "Build goal" },
              ].map((field) => (
                <label key={field.key} className="space-y-2">
                  <span className="text-sm text-slate-300">{field.label}</span>
                  <input
                    value={headlineFields[field.key as keyof typeof headlineFields]}
                    onChange={(event) =>
                      setHeadlineFields((current) => ({
                        ...current,
                        [field.key]: event.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/50"
                  />
                </label>
              ))}
              <label className="space-y-2 md:col-span-2">
                <span className="text-sm text-slate-300">Identity summary</span>
                <textarea
                  value={headlineFields.self_desc}
                  onChange={(event) =>
                    setHeadlineFields((current) => ({
                      ...current,
                      self_desc: event.target.value,
                    }))
                  }
                  rows={4}
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/50"
                />
              </label>
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            {fieldConfig.map(({ key, title, hint, icon: Icon }) => (
              <div key={key} className="rounded-[24px] border border-white/[0.08] bg-white/[0.03] p-5">
                <div className="mb-3 flex items-center gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-2.5">
                    <Icon className="h-4 w-4 text-cyan-300" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{title}</h3>
                    <p className="text-xs leading-5 text-slate-500">{hint}</p>
                  </div>
                </div>
                <textarea
                  rows={6}
                  value={profileValues[key]}
                  onChange={(event) =>
                    setProfileValues((current) => ({
                      ...current,
                      [key]: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/50"
                />
              </div>
            ))}
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-[28px] border border-white/[0.08] bg-white/[0.03] p-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">Identity summary service</p>
            <h3 className="mt-2 text-xl font-semibold text-white">What the system currently believes</h3>
            <p className="mt-3 text-sm leading-6 text-slate-400">{data?.summary.narrative}</p>
            <div className="mt-6 space-y-4">
              {summaryGroups.map((group) => (
                <div key={group.label}>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{group.label}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.items.length > 0 ? group.items.map((item) => (
                      <span key={item} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200">
                        {item}
                      </span>
                    )) : (
                      <span className="text-sm text-slate-500">Add more profile detail to improve this section.</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[28px] border border-white/[0.08] bg-gradient-to-br from-cyan-500/10 via-transparent to-violet-500/10 p-6">
            <h3 className="text-lg font-semibold text-white">Why this matters</h3>
            <div className="mt-4 space-y-3 text-sm leading-6 text-slate-300">
              <p>The frontier engine uses these signals to explain why a path fits instead of showing generic adjacent roles.</p>
              <p>Sprint generation uses your ambitions, proof assets, and preferred outputs to shape realistic work rather than demo filler.</p>
              <p>Reviews will use the same profile to update future recommendations after each artifact or sprint outcome.</p>
            </div>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="mt-6 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save identity profile"}
            </button>
            {message ? <p className="mt-3 text-sm text-slate-300">{message}</p> : null}
          </section>
        </div>
      </div>
    </div>
  );
}
