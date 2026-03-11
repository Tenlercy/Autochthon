import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Lightbulb, Plus, Sparkles, ArrowUpRight, Archive, RotateCcw,
  Zap, Target, ChevronRight, Search, X
} from "lucide-react";
import { useDashboard } from "@/hooks/use-dashboard";
import { useUser } from "@/hooks/use-user";
import PersonalizationLoading from "@/components/personalization-loading";

type IdeaStatus = "new" | "scored" | "sprint" | "archived";

interface Idea {
  id: number;
  title: string;
  description: string;
  status: IdeaStatus;
  score: number;
  category: string;
  horizon: string;
  color: string;
  tagColor: string;
  source: "seeded" | "custom";
}

const IDEAS_STORAGE_KEY = "repetive-people-ideas";

const initialIdeas: Idea[] = [
  {
    id: 1,
    title: "Build a no-code AI workflow template library",
    description: "A curated set of reusable AI workflow templates for PMs and builders. Solves the cold-start problem for teams adopting AI tools.",
    status: "sprint",
    score: 91,
    category: "Product",
    horizon: "7 days",
    color: "from-violet-500/20 via-transparent to-transparent",
    tagColor: "bg-violet-500/10 text-violet-300 border-violet-500/20",
    source: "seeded",
  },
  {
    id: 2,
    title: "Launch a weekly AI systems newsletter",
    description: "Weekly digest for high-tech knowledge workers on AI systems, mental models, and product decisions. Build audience before building product.",
    status: "scored",
    score: 74,
    category: "Content",
    horizon: "14 days",
    color: "from-cyan-500/15 via-transparent to-transparent",
    tagColor: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
    source: "seeded",
  },
  {
    id: 3,
    title: "Productize my systems design process as a workshop",
    description: "Package expertise into a 2-hour workshop: 'How to design your AI-enhanced work system'. Target PMs and operators.",
    status: "scored",
    score: 68,
    category: "Advisory",
    horizon: "30 days",
    color: "from-amber-500/15 via-transparent to-transparent",
    tagColor: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    source: "seeded",
  },
  {
    id: 4,
    title: "Create a personal API documentation tool",
    description: "A lightweight tool that generates beautiful API docs from code comments. Scratches my own itch, probably has broader appeal.",
    status: "new",
    score: 45,
    category: "Tool",
    horizon: "Unknown",
    color: "from-emerald-500/15 via-transparent to-transparent",
    tagColor: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    source: "seeded",
  },
  {
    id: 5,
    title: "Partner with 2 PM communities on AI education",
    description: "Identify and approach 2 product-focused Slack communities to co-create AI learning content. Distribution + credibility play.",
    status: "new",
    score: 52,
    category: "Partnership",
    horizon: "21 days",
    color: "from-rose-500/15 via-transparent to-transparent",
    tagColor: "bg-rose-500/10 text-rose-300 border-rose-500/20",
    source: "seeded",
  },
  {
    id: 6,
    title: "Ghost-writing service for founders on AI strategy",
    description: "Offer ghostwriting for founder LinkedIn posts about AI adoption. Low time investment, high signal on demand.",
    status: "archived",
    score: 30,
    category: "Service",
    horizon: "On hold",
    color: "from-slate-500/10 via-transparent to-transparent",
    tagColor: "bg-slate-500/10 text-slate-500 border-slate-500/20",
    source: "seeded",
  },
];

function isIdeaStatus(value: unknown): value is IdeaStatus {
  return value === "new" || value === "scored" || value === "sprint" || value === "archived";
}

function isIdea(value: unknown): value is Idea {
  if (!value || typeof value !== "object") return false;

  const idea = value as Record<string, unknown>;

  return (
    typeof idea.id === "number" &&
    typeof idea.title === "string" &&
    typeof idea.description === "string" &&
    isIdeaStatus(idea.status) &&
    typeof idea.score === "number" &&
    typeof idea.category === "string" &&
    typeof idea.horizon === "string" &&
    typeof idea.color === "string" &&
    typeof idea.tagColor === "string" &&
    (idea.source === "seeded" || idea.source === "custom")
  );
}

function loadStoredIdeas() {
  if (typeof window === "undefined") return initialIdeas;

  try {
    const storedIdeas = window.localStorage.getItem(IDEAS_STORAGE_KEY);
    if (!storedIdeas) return initialIdeas;

    const parsed = JSON.parse(storedIdeas);
    if (!Array.isArray(parsed)) return initialIdeas;

    const validIdeas = parsed.filter(isIdea);
    return validIdeas.length > 0 ? validIdeas : initialIdeas;
  } catch {
    return initialIdeas;
  }
}

function buildIdeasFromContext(
  opportunities: Array<{ title: string; signal: string; horizon: string; progress: number }>,
  role: string,
  frontier: string,
  buildGoal: string,
): Idea[] {
  const seededIdeas: Idea[] = opportunities.slice(0, 3).map((opportunity, index): Idea => {
    const status: IdeaStatus = index === 0 ? "sprint" : "scored";

    return {
      id: index + 1,
      title: opportunity.title,
      description: opportunity.signal,
      status,
      score: Math.max(40, Math.min(96, opportunity.progress + (index === 0 ? 8 : 0))),
      category: index === 0 ? "Sprint" : index === 1 ? "Frontier" : "Offer",
      horizon: opportunity.horizon,
      color: index === 0
        ? "from-violet-500/20 via-transparent to-transparent"
        : index === 1
          ? "from-cyan-500/15 via-transparent to-transparent"
          : "from-amber-500/15 via-transparent to-transparent",
      tagColor: index === 0
        ? "bg-violet-500/10 text-violet-300 border-violet-500/20"
        : index === 1
          ? "bg-cyan-500/10 text-cyan-300 border-cyan-500/20"
          : "bg-amber-500/10 text-amber-300 border-amber-500/20",
      source: "seeded",
    };
  });

  return [
    ...seededIdeas,
    {
      id: 101,
      title: `Turn ${role} experience into a repeatable system asset`,
      description: `Capture what you already do well in ${role.toLowerCase()} and turn it into a reusable workflow or service artifact.`,
      status: "new",
      score: 56,
      category: "System",
      horizon: "10 days",
      color: "from-emerald-500/15 via-transparent to-transparent",
      tagColor: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
      source: "seeded",
    },
    {
      id: 102,
      title: `Document the path into ${frontier}`,
      description: `Use notes, content, or lightweight artifacts to make your movement toward ${frontier} legible.`,
      status: "new",
      score: 49,
      category: "Content",
      horizon: "14 days",
      color: "from-rose-500/15 via-transparent to-transparent",
      tagColor: "bg-rose-500/10 text-rose-300 border-rose-500/20",
      source: "seeded",
    },
    {
      id: 103,
      title: `De-risk ${buildGoal}`,
      description: "Run the smallest experiment that would tell you whether this deserves a full sprint.",
      status: "archived",
      score: 28,
      category: "Experiment",
      horizon: "On hold",
      color: "from-slate-500/10 via-transparent to-transparent",
      tagColor: "bg-slate-500/10 text-slate-500 border-slate-500/20",
      source: "seeded",
    },
  ];
}

function mergeSeededIdeas(previousIdeas: Idea[], nextIdeas: Idea[]) {
  const previousSeededIdeas = new Map(
    previousIdeas.filter((idea) => idea.source === "seeded").map((idea) => [idea.id, idea]),
  );
  const customIdeas = previousIdeas.filter((idea) => idea.source === "custom");

  const mergedSeededIdeas = nextIdeas.map((idea) => {
    const previousIdea = previousSeededIdeas.get(idea.id);
    if (!previousIdea) return idea;

    return {
      ...idea,
      status: previousIdea.status,
    };
  });

  return [...customIdeas, ...mergedSeededIdeas];
}

const statusConfig: Record<IdeaStatus, { label: string; color: string; bg: string }> = {
  new: { label: "New", color: "text-slate-300", bg: "bg-slate-500/10 border-slate-500/20" },
  scored: { label: "Scored", color: "text-amber-300", bg: "bg-amber-500/10 border-amber-500/20" },
  sprint: { label: "In sprint", color: "text-emerald-300", bg: "bg-emerald-500/10 border-emerald-500/20" },
  archived: { label: "Archived", color: "text-slate-500", bg: "bg-slate-700/20 border-slate-700/30" },
};

const stagger = {
  container: { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } },
  item: { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } },
};

export default function IdeasPage() {
  const [ideas, setIdeas] = useState<Idea[]>(() => loadStoredIdeas());
  const [filter, setFilter] = useState<IdeaStatus | "all">("all");
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const personalizationSignature = useRef<string | null>(null);
  const { data: dashboard, isLoading: isDashboardLoading } = useDashboard();
  const { user } = useUser();

  const role = user?.role || dashboard?.currentRole || "Product builder";
  const frontier = user?.frontier || "AI systems";
  const buildGoal = user?.build || dashboard?.activeSprintName || "7-day MVP";
  const operatingMode = dashboard?.operatingMode ?? user?.constraints?.working_mode ?? "focused written execution";
  const primarySkill = dashboard?.primarySkill ?? user?.skills?.split(",")[0]?.trim() ?? "systems thinking";
  const onboardingComplete = user?.onboarding_complete === "true";

  useEffect(() => {
    if (!dashboard?.opportunities) return;

    const nextSignature = JSON.stringify({
      role,
      frontier,
      buildGoal,
      opportunities: dashboard.opportunities.map((opportunity) => ({
        title: opportunity.title,
        signal: opportunity.signal,
        horizon: opportunity.horizon,
        progress: opportunity.progress,
      })),
    });

    if (personalizationSignature.current === nextSignature) return;

    setIdeas((currentIdeas) =>
      mergeSeededIdeas(currentIdeas, buildIdeasFromContext(dashboard.opportunities, role, frontier, buildGoal)),
    );
    personalizationSignature.current = nextSignature;
  }, [dashboard, role, frontier, buildGoal]);

  useEffect(() => {
    window.localStorage.setItem(IDEAS_STORAGE_KEY, JSON.stringify(ideas));
  }, [ideas]);

  const filtered = ideas.filter((i) => {
    const matchStatus = filter === "all" || i.status === filter;
    const matchSearch =
      !searchQ ||
      i.title.toLowerCase().includes(searchQ.toLowerCase()) ||
      i.description.toLowerCase().includes(searchQ.toLowerCase());
    return matchStatus && matchSearch;
  });

  function addIdea() {
    if (!newTitle.trim()) return;
    const newIdea: Idea = {
      id: Date.now(),
      title: newTitle.trim(),
      description: newDesc.trim() || "No description yet.",
      status: "new",
      score: Math.floor(30 + Math.random() * 30),
      category: "Idea",
      horizon: "TBD",
      color: "from-violet-500/15 via-transparent to-transparent",
      tagColor: "bg-violet-500/10 text-violet-300 border-violet-500/20",
      source: "custom",
    };
    setIdeas((currentIdeas) => [newIdea, ...currentIdeas]);
    setNewTitle("");
    setNewDesc("");
    setAdding(false);
  }

  function promoteIdea(id: number) {
    setIdeas((currentIdeas) => currentIdeas.map((i) => {
      if (i.id !== id) return i;
      const next: IdeaStatus =
        i.status === "new" ? "scored" : i.status === "scored" ? "sprint" : i.status;
      return { ...i, status: next };
    }));
  }

  function archiveIdea(id: number) {
    setIdeas((currentIdeas) => currentIdeas.map((i) => (i.id === id ? { ...i, status: "archived" } : i)));
  }

  function reviveIdea(id: number) {
    setIdeas((currentIdeas) => currentIdeas.map((i) => (i.id === id ? { ...i, status: "new" } : i)));
  }

  const counts = {
    all: ideas.length,
    new: ideas.filter((i) => i.status === "new").length,
    scored: ideas.filter((i) => i.status === "scored").length,
    sprint: ideas.filter((i) => i.status === "sprint").length,
    archived: ideas.filter((i) => i.status === "archived").length,
  };

  if (onboardingComplete && isDashboardLoading && !dashboard) {
    return (
      <PersonalizationLoading
        title="Loading your idea pipeline"
        description="Seeding the inbox from your role, frontier, and active sprint before ideas render."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/8 px-3 py-1.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-amber-300">Ideas Inbox</span>
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">Your idea pipeline</h2>
            <p className="mt-2 text-[14px] leading-6 text-slate-500">
              Ideas are seeded from your role, frontier, and active build so the inbox starts aligned instead of generic.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[role, frontier, primarySkill, operatingMode].map((signal) => (
                <span
                  key={signal}
                  className="rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1 text-[12px] text-slate-300"
                >
                  {signal}
                </span>
              ))}
            </div>
          </div>
          <button
            data-testid="button-add-idea"
            onClick={() => setAdding(true)}
            className="shrink-0 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2.5 text-[13px] font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add idea
          </button>
        </div>
      </motion.div>

      {/* Add idea modal */}
      <AnimatePresence>
        {adding && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="rounded-[24px] border border-white/[0.1] bg-white/[0.04] p-5 backdrop-blur-xl"
            style={{ boxShadow: "0 0 0 1px rgba(255,255,255,0.06), 0 24px 48px rgba(0,0,0,0.5)" }}
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="text-[15px] font-semibold text-white">New idea</p>
              <button
                onClick={() => setAdding(false)}
                className="rounded-lg p-1 text-slate-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                data-testid="input-idea-title"
                placeholder="What's the idea?"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2.5 text-[14px] text-white placeholder-slate-600 outline-none focus:border-violet-500/40 focus:ring-0"
              />
              <textarea
                data-testid="input-idea-description"
                placeholder="Describe it briefly... (optional)"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                rows={2}
                className="w-full resize-none rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2.5 text-[14px] text-white placeholder-slate-600 outline-none focus:border-violet-500/40"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setAdding(false)}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-[13px] text-slate-400 transition hover:text-white"
                >
                  Cancel
                </button>
                <button
                  data-testid="button-submit-idea"
                  onClick={addIdea}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-2 text-[13px] font-semibold text-white transition hover:opacity-90"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  Add to inbox
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters + search */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        className="flex flex-wrap items-center gap-3"
      >
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
          <input
            data-testid="input-search-ideas"
            placeholder="Search ideas..."
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            className="rounded-full border border-white/[0.07] bg-white/[0.03] pl-9 pr-4 py-2 text-[13px] text-slate-300 placeholder-slate-600 outline-none focus:border-violet-500/30 w-52"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["all", "new", "scored", "sprint", "archived"] as const).map((s) => (
            <button
              key={s}
              data-testid={`filter-${s}`}
              onClick={() => setFilter(s)}
              className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition ${
                filter === s
                  ? "border-violet-500/30 bg-violet-500/15 text-violet-300"
                  : "border-white/[0.06] bg-white/[0.02] text-slate-500 hover:border-white/10 hover:text-slate-300"
              }`}
            >
              {s === "all" ? "All" : statusConfig[s].label}
              <span className="ml-1.5 text-[11px] opacity-60">{counts[s]}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Ideas list */}
      <motion.div
        variants={stagger.container}
        initial="hidden"
        animate="show"
        className="space-y-3"
      >
        {filtered.length === 0 && (
          <div className="rounded-[24px] border border-white/[0.06] bg-white/[0.02] p-10 text-center">
            <Lightbulb className="mx-auto mb-3 h-8 w-8 text-slate-700" />
            <p className="text-[14px] text-slate-500">No ideas found</p>
          </div>
        )}
        {filtered.map((idea) => {
          const st = statusConfig[idea.status];
          return (
            <motion.div
              key={idea.id}
              variants={stagger.item}
              data-testid={`idea-card-${idea.id}`}
              className="group relative overflow-hidden rounded-[22px] border border-white/[0.07] bg-white/[0.02]"
              style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04), 0 4px 16px rgba(0,0,0,0.3)" }}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-r ${idea.color} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
              />
              <div className="relative flex items-start gap-4 p-5">
                {/* Score ring */}
                <div className="flex shrink-0 flex-col items-center">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-full text-[14px] font-bold text-white"
                    style={{
                      background: `conic-gradient(rgb(139,92,246) ${idea.score * 3.6}deg, rgba(255,255,255,0.05) 0deg)`,
                    }}
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#020510] text-[12px] font-bold">
                      {idea.score}
                    </div>
                  </div>
                  <p className="mt-1 text-[9px] text-slate-600">score</p>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <h4 className="text-[15px] font-semibold text-white">{idea.title}</h4>
                  </div>
                  <p className="text-[13px] leading-5 text-slate-500">{idea.description}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${st.bg} ${st.color}`}>
                      {st.label}
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] ${idea.tagColor}`}>
                      {idea.category}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-slate-600">
                      <Target className="h-3 w-3" /> {idea.horizon}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-1.5">
                  {idea.status === "archived" ? (
                    <button
                      data-testid={`revive-idea-${idea.id}`}
                      onClick={() => reviveIdea(idea.id)}
                      className="flex items-center gap-1.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-1.5 text-[12px] text-slate-400 transition hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Revive
                    </button>
                  ) : (
                    <>
                      {idea.status !== "sprint" && (
                        <button
                          data-testid={`promote-idea-${idea.id}`}
                          onClick={() => promoteIdea(idea.id)}
                          className="flex items-center gap-1.5 rounded-xl border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-[12px] text-violet-300 transition hover:bg-violet-500/20"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" />
                          {idea.status === "new" ? "Score" : "Start sprint"}
                        </button>
                      )}
                      {idea.status === "sprint" && (
                        <span className="flex items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-[12px] text-emerald-300">
                          <Zap className="h-3.5 w-3.5" />
                          In sprint
                        </span>
                      )}
                      <button
                        data-testid={`archive-idea-${idea.id}`}
                        onClick={() => archiveIdea(idea.id)}
                        className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-1.5 text-slate-600 transition hover:text-slate-400"
                      >
                        <Archive className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
