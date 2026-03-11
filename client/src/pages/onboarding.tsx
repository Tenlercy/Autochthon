import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, ChevronRight, ChevronLeft, Sparkles, User, Target,
  Briefcase, Clock, ArrowRight, Zap
} from "lucide-react";
import { isOnboardingComplete, useUser } from "@/hooks/use-user";

const steps = [
  {
    id: 1,
    title: "Identity & Current Role",
    subtitle: "Tell us who you are right now",
    icon: User,
    color: "text-violet-400",
    glow: "rgba(139,92,246,0.3)",
    gradient: "from-violet-500 to-fuchsia-500",
    fields: [
      { key: "role", label: "Current role", placeholder: "e.g. Product Manager at Acme, or Freelance Designer", type: "input" },
      { key: "years", label: "Years of experience", placeholder: "e.g. 5 years in product, 2 in engineering", type: "input" },
      { key: "domain", label: "Primary domain", placeholder: "e.g. B2B SaaS, Consumer apps, Dev tools", type: "input" },
      { key: "self_desc", label: "Describe yourself in one sentence", placeholder: "e.g. Systems-thinker who builds products that last", type: "textarea" },
    ],
  },
  {
    id: 2,
    title: "Ambition & Direction",
    subtitle: "Where do you want to go?",
    icon: Target,
    color: "text-cyan-400",
    glow: "rgba(34,211,238,0.3)",
    gradient: "from-cyan-400 to-sky-500",
    fields: [
      { key: "become", label: "What do you want to become?", placeholder: "e.g. An AI product builder with a small consulting studio", type: "textarea" },
      { key: "build", label: "What do you want to build this year?", placeholder: "e.g. Launch an AI copilot tool and grow to 100 users", type: "textarea" },
      { key: "frontier", label: "What kind of frontier excites you most?", placeholder: "e.g. AI systems, operator-founder path, content + IP", type: "input" },
    ],
  },
  {
    id: 3,
    title: "Assets & Signals",
    subtitle: "What have you already built?",
    icon: Briefcase,
    color: "text-amber-400",
    glow: "rgba(251,191,36,0.3)",
    gradient: "from-amber-400 to-orange-500",
    fields: [
      { key: "portfolio", label: "Portfolio, GitHub, or LinkedIn", placeholder: "e.g. github.com/you or notion.so/yourwork", type: "input" },
      { key: "past_projects", label: "Past projects you're proud of", placeholder: "e.g. Redesigned pricing flow that 3x'd conversion, built internal AI tool for ops team", type: "textarea" },
      { key: "skills", label: "Core skills you want to leverage", placeholder: "e.g. Systems thinking, user research, rapid prototyping", type: "input" },
    ],
  },
  {
    id: 4,
    title: "Constraints & Style",
    subtitle: "How do you prefer to operate?",
    icon: Clock,
    color: "text-emerald-400",
    glow: "rgba(52,211,153,0.3)",
    gradient: "from-emerald-400 to-teal-500",
    fields: [
      { key: "hours", label: "Available hours per week (outside main job)", placeholder: "e.g. 8-10 hours on weekends", type: "input" },
      { key: "risk", label: "Risk tolerance", placeholder: "e.g. Medium — I want to explore, but need income stability", type: "input" },
      { key: "working_mode", label: "Preferred working style", placeholder: "e.g. Deep work in long sessions, prefer written over verbal", type: "input" },
      { key: "no_ai", label: "What you don't want AI to do for you", placeholder: "e.g. Never make strategic decisions without my approval", type: "textarea" },
    ],
  },
];

const outputs = [
  "Core role statement",
  "Capability map",
  "Adjacent role graph",
  "Top 3 opportunity hypotheses",
  "Recommended first sprint",
];

type Page = "home" | "frontier" | "identity" | "onboarding" | "agents" | "ideas" | "projects" | "artifacts" | "reviews";

function buildValuesFromUser(user: ReturnType<typeof useUser>["user"]): Record<string, string> {
  if (!user) return {};

  return {
    role: user.role || "",
    years: user.years || "",
    domain: user.domain || "",
    self_desc: user.self_desc || "",
    become: user.become || "",
    build: user.build || "",
    frontier: user.frontier || "",
    portfolio: user.portfolio || "",
    past_projects: user.past_projects || "",
    skills: user.skills || "",
    hours: user.constraints?.hours || "",
    risk: user.constraints?.risk || "",
    working_mode: user.constraints?.working_mode || "",
    no_ai: user.constraints?.no_ai || "",
  };
}

export default function OnboardingPage({ onNavigate }: { onNavigate?: (page: Page) => void }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [shouldAutoRedirect, setShouldAutoRedirect] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const hasHydratedFromUser = useRef(false);
  const { user, isLoading, updateOnboarding, resetOnboarding } = useUser();

  useEffect(() => {
    if (!user || hasHydratedFromUser.current) return;

    setValues(buildValuesFromUser(user));
    setCompleted(isOnboardingComplete(user));
    setShouldAutoRedirect(false);
    hasHydratedFromUser.current = true;
  }, [user]);

  useEffect(() => {
    if (!completed || !shouldAutoRedirect) return;

    const timer = window.setTimeout(() => {
      onNavigate?.("home");
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [completed, onNavigate, shouldAutoRedirect]);

  async function handleNext() {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setSaveError(null);
      const { hours, risk, working_mode, no_ai, ...profileFields } = values;
      const payload = {
        ...profileFields,
        constraints: {
          hours,
          risk,
          working_mode,
          no_ai,
        },
      };

      // Save onboarding data
      setIsSaving(true);
      try {
        const updated = await updateOnboarding(payload);
        setValues(buildValuesFromUser(updated));
        const completed = isOnboardingComplete(updated);
        setCompleted(completed);
        setShouldAutoRedirect(completed);
      } catch (error) {
        console.error("Failed to save onboarding:", error);
        setSaveError("Could not save your onboarding details. Please try again.");
      } finally {
        setIsSaving(false);
      }
    }
  }

  function handleBack() {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  }

  async function handleRestart() {
    setSaveError(null);
    setIsResetting(true);
    try {
      hasHydratedFromUser.current = false;
      const updated = await resetOnboarding();
      setValues(buildValuesFromUser(updated));
      setCompleted(false);
      setShouldAutoRedirect(false);
      setCurrentStep(0);
      hasHydratedFromUser.current = true;
    } catch (error) {
      console.error("Failed to reset onboarding:", error);
      setSaveError("Could not reset your onboarding details. Please try again.");
    } finally {
      setIsResetting(false);
    }
  }

  function handleEditDetails() {
    setSaveError(null);
    setShouldAutoRedirect(false);
    setCompleted(false);
    setCurrentStep(0);
  }

  const step = steps[currentStep];
  const Icon = step.icon;
  const summaryRole = values.role || user?.role || "your current role";
  const summaryBuild = values.build || user?.build || "your first build";
  const summaryFrontier = values.frontier || user?.frontier || "your next frontier";

  if (isLoading && !hasHydratedFromUser.current) {
    return (
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <div className="h-5 w-24 rounded-full bg-white/[0.06]" />
          <div className="h-10 w-72 rounded-2xl bg-white/[0.06]" />
          <div className="h-4 w-[32rem] max-w-full rounded-full bg-white/[0.04]" />
        </motion.div>
        <div
          className="rounded-[28px] border border-white/[0.08] bg-white/[0.02] p-7"
          style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06), 0 16px 48px rgba(0,0,0,0.4)" }}
        >
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="space-y-2">
                <div className="h-4 w-32 rounded-full bg-white/[0.05]" />
                <div className="h-12 rounded-xl bg-white/[0.04]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-rose-500/20 bg-rose-500/8 px-3 py-1.5">
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-rose-300">Onboarding</span>
        </div>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">Build your user model</h2>
        <p className="mt-2 text-[14px] leading-6 text-slate-500">
          This isn't a form — it's a strategic intake. You'll leave with a capability map and a concrete first sprint.
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {!completed ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.35 }}
            className="grid gap-6 xl:grid-cols-[1fr_380px]"
          >
            {/* Left: form */}
            <div>
              {/* Step indicator */}
              <div className="mb-6 flex items-center gap-3">
                {steps.map((s, idx) => (
                  <div key={s.id} className="flex items-center gap-2">
                    <motion.div
                      animate={{
                        scale: idx === currentStep ? 1.1 : 1,
                      }}
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-bold transition-all ${
                        idx < currentStep
                          ? "bg-gradient-to-br from-violet-500 to-cyan-500 text-white"
                          : idx === currentStep
                          ? "bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-lg shadow-violet-500/30"
                          : "border border-white/10 bg-white/[0.03] text-slate-600"
                      }`}
                    >
                      {idx < currentStep ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                    </motion.div>
                    {idx < steps.length - 1 && (
                      <div
                        className={`h-px w-8 transition-all ${
                          idx < currentStep ? "bg-gradient-to-r from-violet-500 to-cyan-500" : "bg-white/10"
                        }`}
                      />
                    )}
                  </div>
                ))}
                <span className="ml-2 text-[13px] text-slate-500">
                  Step {currentStep + 1} of {steps.length}
                </span>
              </div>

              {/* Form card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-[28px] border border-white/[0.08] bg-white/[0.02] p-7"
                  style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06), 0 16px 48px rgba(0,0,0,0.4)" }}
                >
                  {/* Step header */}
                  <div className="mb-6 flex items-center gap-4">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
                      style={{
                        background: `radial-gradient(ellipse, ${step.glow}, transparent 70%)`,
                        border: "1px solid rgba(255,255,255,0.07)",
                      }}
                    >
                      <Icon className={`h-5 w-5 ${step.color}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <div
                          className={`h-1 w-6 rounded-full bg-gradient-to-r ${step.gradient}`}
                        />
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-600">
                          Step {step.id}
                        </p>
                      </div>
                      <h3 className="text-[20px] font-semibold text-white">{step.title}</h3>
                      <p className="text-[13px] text-slate-500">{step.subtitle}</p>
                    </div>
                  </div>

                  {/* Fields */}
                  <div className="space-y-4">
                    {step.fields.map((field) => (
                      <div key={field.key}>
                        <label className="mb-1.5 block text-[12px] font-medium text-slate-400">
                          {field.label}
                        </label>
                        {field.type === "textarea" ? (
                          <textarea
                            data-testid={`input-${field.key}`}
                            placeholder={field.placeholder}
                            value={values[field.key] || ""}
                            onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                            rows={3}
                            className="w-full resize-none rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-[14px] text-white placeholder-slate-700 outline-none transition focus:border-violet-500/40 focus:bg-white/[0.05]"
                          />
                        ) : (
                          <input
                            data-testid={`input-${field.key}`}
                            placeholder={field.placeholder}
                            value={values[field.key] || ""}
                            onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-[14px] text-white placeholder-slate-700 outline-none transition focus:border-violet-500/40 focus:bg-white/[0.05]"
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Navigation */}
                  {saveError && (
                    <p className="mb-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-300">
                      {saveError}
                    </p>
                  )}
                  <div className="mt-7 flex items-center justify-between">
                    <button
                      data-testid="button-back"
                      onClick={handleBack}
                      disabled={currentStep === 0}
                      className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-[13px] text-slate-400 transition hover:text-white disabled:opacity-30"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Back
                    </button>
                    <button
                      data-testid="button-next"
                      onClick={handleNext}
                      disabled={isSaving}
                      className={`flex items-center gap-2 rounded-xl bg-gradient-to-r ${step.gradient} px-5 py-2.5 text-[13px] font-semibold text-white shadow-lg transition hover:opacity-90 disabled:opacity-50`}
                    >
                      {currentStep === steps.length - 1 ? (
                        <>
                          <Sparkles className="h-4 w-4" />
                          {isSaving ? "Generating..." : "Generate my system"}
                        </>
                      ) : (
                        <>
                          Continue
                          <ChevronRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right: what you get */}
            <div className="space-y-5">
              <div
                className="rounded-[28px] border border-white/[0.08] bg-white/[0.02] p-5"
                style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)" }}
              >
                <p className="mb-3 text-[13px] font-semibold text-white">What you'll receive immediately</p>
                <div className="space-y-2">
                  {outputs.map((item) => (
                    <div key={item} className="flex items-center gap-2.5 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3.5 py-2.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span className="text-[13px] text-slate-300">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="rounded-[28px] border border-white/[0.08] bg-white/[0.02] p-5"
                style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)" }}
              >
                <p className="mb-3 text-[13px] font-semibold text-white">UX principles</p>
                <div className="space-y-2.5">
                  {[
                    "Starts from your familiar role, not AI jargon",
                    "Asks what you want to become, not just what you do",
                    "Uploads optional but meaningful",
                    "Ends with action, not just analysis",
                  ].map((rule) => (
                    <div key={rule} className="flex items-start gap-2">
                      <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                      <p className="text-[12px] leading-5 text-slate-500">{rule}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="rounded-[28px] border border-white/[0.08] bg-white/[0.02] p-5"
                style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)" }}
              >
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-slate-500" />
                  <p className="text-[13px] text-slate-500">Estimated time: <span className="font-semibold text-white">6-8 minutes</span></p>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="complete"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="rounded-[32px] border border-white/[0.08] bg-white/[0.02] p-10 text-center"
            style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06), 0 32px 64px rgba(0,0,0,0.5)" }}
          >
            {/* Animated glow orb */}
            <div className="relative mx-auto mb-8 flex h-24 w-24 items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 blur-2xl"
              />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-500 shadow-2xl shadow-violet-500/30">
                <Sparkles className="h-10 w-10 text-white" />
              </div>
            </div>

            <h3 className="text-3xl font-semibold text-white">Your system is ready</h3>
            <p className="mt-3 text-[15px] text-slate-400 max-w-md mx-auto">
              Your agents have built your capability map, identified 3 frontier opportunities, and prepared your first sprint.
            </p>
            <p className="mt-2 text-[12px] font-medium uppercase tracking-[0.16em] text-cyan-300">
              {shouldAutoRedirect ? "Redirecting to command center..." : "Profile calibrated and ready"}
            </p>

            <div className="mt-8 grid max-w-4xl gap-3 text-left sm:grid-cols-3 mx-auto">
              {[
                { label: "Role anchor", value: summaryRole },
                { label: "Primary build", value: summaryBuild },
                { label: "Expansion frontier", value: summaryFrontier },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-4"
                  style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)" }}
                >
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">{item.label}</p>
                  <p className="mt-2 text-[14px] font-medium leading-6 text-white">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 text-left max-w-2xl mx-auto">
              {outputs.map((item, i) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-center gap-3 rounded-2xl border border-emerald-500/15 bg-emerald-500/8 px-4 py-3"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span className="text-[13px] font-medium text-slate-200">{item}</span>
                </motion.div>
              ))}
            </div>

            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                data-testid="button-view-command-center"
                onClick={() => onNavigate?.("home")}
                className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3 text-[14px] font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-90"
              >
                <Zap className="h-4 w-4" />
                Go to Command Center
              </button>
              <button
                data-testid="button-edit-onboarding"
                onClick={handleEditDetails}
                className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-6 py-3 text-[14px] font-medium text-cyan-100 transition hover:bg-cyan-400/15"
              >
                Edit details
              </button>
              <button
                data-testid="button-restart-onboarding"
                onClick={handleRestart}
                disabled={isResetting}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.04] px-6 py-3 text-[14px] font-medium text-slate-400 transition hover:text-white disabled:opacity-50"
              >
                {isResetting ? "Resetting..." : "Start over"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
