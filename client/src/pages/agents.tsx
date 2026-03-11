import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  WandSparkles, Bell, Brain, Target, Search, FileText, RotateCcw,
  Star, ChevronDown, ChevronUp, Zap, ArrowRight
} from "lucide-react";
import { type DashboardAgent, useDashboard } from "@/hooks/use-dashboard";
import { isOnboardingComplete, useUser } from "@/hooks/use-user";
import PersonalizationLoading from "@/components/personalization-loading";

type Page = "home" | "frontier" | "identity" | "onboarding" | "agents" | "ideas" | "projects" | "artifacts" | "reviews";

const agentCards = [
  {
    id: "chief",
    name: "Chief of Staff",
    tagline: "Orchestrates your entire AI team",
    purpose:
      "Owns orchestration, priority routing, and the user-facing summary layer. Compresses agent activity into one coherent daily brief.",
    outputs: ["Daily brief", "Priority stack", "Decision requests", "Team handoff"],
    icon: Star,
    gradient: "from-violet-500 via-purple-600 to-fuchsia-700",
    glow: "rgba(139,92,246,0.35)",
    border: "border-violet-500/20",
    tag: "Core orchestrator",
    tagColor: "bg-violet-500/10 text-violet-300 border-violet-500/20",
    responsibilities: [
      "Routes work between agents",
      "Compresses multi-agent noise into one voice",
      "Surfaces only the highest-value next action",
      "Manages approval requests for high-risk actions",
    ],
  },
  {
    id: "identity",
    name: "Identity Agent",
    tagline: "Builds and maintains your user model",
    purpose:
      "Maintains current role, strengths, assets, ambitions, constraints, and frontier adjacency. Continuously updates as you grow.",
    outputs: ["Capability map", "Role graph", "Growth signals", "Strength profile"],
    icon: Brain,
    gradient: "from-fuchsia-500 via-pink-500 to-rose-600",
    glow: "rgba(217,70,239,0.35)",
    border: "border-fuchsia-500/20",
    tag: "Identity layer",
    tagColor: "bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/20",
    responsibilities: [
      "Infers skills from notes, history, and portfolio",
      "Maps adjacent roles and capability transfer",
      "Tracks ambition signals over time",
      "Maintains constraints and energy patterns",
    ],
  },
  {
    id: "strategy",
    name: "Strategy Agent",
    tagline: "Determines your best next moves",
    purpose:
      "Ranks long-term paths, role expansion hypotheses, and strategic focus areas. Works from identity signals to produce ranked opportunity paths.",
    outputs: ["Strategic themes", "30-day plan", "Path ranking", "Hypothesis list"],
    icon: Target,
    gradient: "from-cyan-400 via-sky-500 to-blue-600",
    glow: "rgba(34,211,238,0.35)",
    border: "border-cyan-500/20",
    tag: "Strategic layer",
    tagColor: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
    responsibilities: [
      "Evaluates frontier adjacency by capability",
      "Ranks paths by fit, timing, and effort",
      "Proposes quarterly and annual themes",
      "Adjusts strategy as actions validate paths",
    ],
  },
  {
    id: "execution",
    name: "Execution PM",
    tagline: "Turns ideas into scoped sprints",
    purpose:
      "Converts direction into sprint scopes, tasks, risks, and review checkpoints. Ensures every idea has a real path to completion.",
    outputs: ["Sprint plan", "Task list", "Risk register", "Checkpoint schedule"],
    icon: Zap,
    gradient: "from-emerald-400 via-teal-500 to-green-600",
    glow: "rgba(52,211,153,0.35)",
    border: "border-emerald-500/20",
    tag: "Execution layer",
    tagColor: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    responsibilities: [
      "Scopes 7, 14, and 30-day sprints",
      "Defines owners, dependencies, and deliverables",
      "Identifies risks before they block progress",
      "Creates review checkpoints to validate direction",
    ],
  },
  {
    id: "scout",
    name: "Opportunity Scout",
    tagline: "Surfaces the right opportunities for you",
    purpose:
      "Surfaces relevant role, project, content, partnership, and launch opportunities. All ranked by frontier fit and personal context.",
    outputs: ["Weekly opportunity feed", "Fit score", "Entry action", "Why this matters"],
    icon: Search,
    gradient: "from-amber-400 via-orange-500 to-yellow-600",
    glow: "rgba(251,191,36,0.35)",
    border: "border-amber-500/20",
    tag: "Discovery layer",
    tagColor: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    responsibilities: [
      "Scans for domain-relevant opportunities",
      "Ranks by frontier adjacency and timing",
      "Explains why each opportunity fits you specifically",
      "Provides the first action to enter each opportunity",
    ],
  },
  {
    id: "output",
    name: "Output Agent",
    tagline: "Produces polished artifacts from your work",
    purpose:
      "Converts strategy and execution into polished artifacts for the outside world. Transforms internal direction into external deliverables.",
    outputs: ["PRD", "Pitch deck", "Launch copy", "Memos & briefs"],
    icon: FileText,
    gradient: "from-rose-400 via-pink-500 to-red-600",
    glow: "rgba(244,63,94,0.35)",
    border: "border-rose-500/20",
    tag: "Output layer",
    tagColor: "bg-rose-500/10 text-rose-300 border-rose-500/20",
    responsibilities: [
      "Converts strategy into structured documents",
      "Adapts tone and format for each output type",
      "Maintains brand voice and professional standard",
      "Flags gaps before a document goes external",
    ],
  },
];

function buildAgentCards(
  role: string,
  frontier: string,
  buildGoal: string,
  primarySkill: string,
  agentStates: Partial<Record<DashboardAgent["id"], DashboardAgent>>,
) {
  return agentCards.map((agent) => {
    const state = agentStates[agent.id as DashboardAgent["id"]];

    if (agent.id === "identity") {
      return {
        ...agent,
        tagline: `Maintains your ${role} profile and growth model`,
        purpose: `Tracks your current role in ${role}, the frontier you named (${frontier}), and the constraints that shape realistic execution.`,
        outputs: ["Capability map", "Role graph", "Growth signals", primarySkill],
        runtimeStatus: state?.status,
        runtimeFocus: state?.focus,
      };
    }

    if (agent.id === "strategy") {
      return {
        ...agent,
        tagline: `Ranks the best moves from ${role} into ${frontier}`,
        purpose: `Turns your identity signals into ranked paths, with ${frontier} and ${buildGoal} treated as live strategic bets instead of abstract interests.`,
        runtimeStatus: state?.status,
        runtimeFocus: state?.focus,
      };
    }

    if (agent.id === "execution") {
      return {
        ...agent,
        tagline: `Scopes ${buildGoal} into a manageable sprint`,
        outputs: ["Sprint plan", "Task list", "Risk register", buildGoal],
        runtimeStatus: state?.status,
        runtimeFocus: state?.focus,
      };
    }

    if (agent.id === "scout") {
      return {
        ...agent,
        purpose: `Finds the opportunities, people, and channels most relevant to your move from ${role} toward ${frontier}.`,
        runtimeStatus: state?.status,
        runtimeFocus: state?.focus,
      };
    }

    if (agent.id === "output") {
      return {
        ...agent,
        outputs: ["PRD", "Pitch deck", "Launch copy", `${buildGoal} brief`],
        runtimeStatus: state?.status,
        runtimeFocus: state?.focus,
      };
    }

    return {
      ...agent,
      runtimeStatus: state?.status,
      runtimeFocus: state?.focus,
    };
  });
}

const stagger = {
  container: {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.07 } },
  },
  item: {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
  },
};

function AgentCard({ agent }: { agent: ReturnType<typeof buildAgentCards>[number] }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = agent.icon;

  return (
    <motion.div
      variants={stagger.item}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      data-testid={`agent-card-${agent.id}`}
      className="group relative flex flex-col rounded-[28px] border border-white/[0.07] bg-white/[0.02] overflow-hidden"
      style={{
        boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 16px 48px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)",
      }}
    >
      {/* Top gradient strip */}
      <div
        className={`h-1 w-full bg-gradient-to-r ${agent.gradient} opacity-70`}
      />

      <div className="flex flex-1 flex-col p-6">
        {/* Header */}
        <div className="mb-4 flex items-start justify-between">
          <div
            className="relative rounded-2xl p-[1.5px]"
            style={{ background: `linear-gradient(135deg, ${agent.glow}, transparent)` }}
          >
            <div
              className="flex h-12 w-12 items-center justify-center rounded-[14px]"
              style={{ background: "rgba(0,0,0,0.8)" }}
            >
              <Icon className="h-6 w-6 text-white" />
            </div>
            <motion.div
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="absolute -inset-1 rounded-2xl opacity-30 blur-md"
              style={{ background: agent.glow }}
            />
          </div>
          <span
            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${agent.tagColor}`}
          >
            {agent.tag}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-[18px] font-semibold text-white">{agent.name}</h3>
        <p className="mt-0.5 text-[12px] text-slate-500">{agent.tagline}</p>
        <p className="mt-3 text-[13px] leading-5.5 text-slate-400">{agent.purpose}</p>
        {agent.runtimeStatus && (
          <div className="mt-4 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-3.5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-600">Current state</p>
              <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[10px] font-medium text-slate-300">
                {agent.runtimeStatus}
              </span>
            </div>
            {agent.runtimeFocus && (
              <p className="mt-2 text-[12px] leading-5 text-slate-400">{agent.runtimeFocus}</p>
            )}
          </div>
        )}

        {/* Outputs */}
        <div className="mt-4 border-t border-white/[0.06] pt-4">
          <p className="mb-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-600">
            Typical outputs
          </p>
          <div className="flex flex-wrap gap-1.5">
            {agent.outputs.map((output) => (
              <span
                key={output}
                className="rounded-full border border-white/[0.06] bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-300"
              >
                {output}
              </span>
            ))}
          </div>
        </div>

        {/* Expandable responsibilities */}
        <button
          data-testid={`expand-${agent.id}`}
          onClick={() => setExpanded(!expanded)}
          className="mt-4 flex w-full items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-left transition hover:border-white/10 hover:bg-white/[0.04]"
        >
          <span className="text-[12px] font-medium text-slate-400">Responsibilities</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5 text-slate-600" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-slate-600" />
          )}
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="mt-2 space-y-1.5 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
                {agent.responsibilities.map((r) => (
                  <div key={r} className="flex items-start gap-2">
                    <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-slate-600" />
                    <p className="text-[12px] leading-5 text-slate-500">{r}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function AgentsPage({ onNavigate }: { onNavigate?: (page: Page) => void }) {
  const { user } = useUser();
  const { data: dashboard, isLoading: isDashboardLoading } = useDashboard();
  const onboardingComplete = dashboard?.onboardingComplete ?? isOnboardingComplete(user);

  const role = user?.role || dashboard?.currentRole || "Product builder";
  const frontier = user?.frontier || "AI systems";
  const buildGoal = user?.build || dashboard?.activeSprintName || "7-day MVP";
  const primarySkill = user?.skills?.split(",")[0]?.trim() || "core strength";
  const agentStates = Object.fromEntries(
    (dashboard?.agentTeam ?? []).map((agent) => [agent.id, agent]),
  ) as Partial<Record<DashboardAgent["id"], DashboardAgent>>;
  const cards = buildAgentCards(role, frontier, buildGoal, primarySkill, agentStates);

  if (onboardingComplete && isDashboardLoading && !dashboard) {
    return (
      <PersonalizationLoading
        title="Loading your agent team"
        description="Syncing agent readiness, current focus, and role-specific responsibilities."
      />
    );
  }

  return (
    <div className="space-y-7">
      {!onboardingComplete && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[24px] border border-fuchsia-500/20 bg-fuchsia-500/8 p-5"
          style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)" }}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="pr-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-fuchsia-300">Team setup</p>
              <p className="mt-1 text-[14px] leading-6 text-slate-300">
                Complete onboarding so each agent gets role-specific goals, readiness scoring, and live focus states.
              </p>
            </div>
            <button
              data-testid="button-agents-complete-onboarding"
              onClick={() => onNavigate?.("onboarding")}
              className="inline-flex items-center gap-2 rounded-xl border border-fuchsia-300/30 bg-fuchsia-300/10 px-4 py-2 text-[13px] font-medium text-fuchsia-100 transition hover:bg-fuchsia-300/15"
            >
              <RotateCcw className="h-4 w-4" />
              Complete onboarding
            </button>
          </div>
        </motion.div>
      )}

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-fuchsia-500/20 bg-fuchsia-500/8 px-3 py-1.5">
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-fuchsia-300">Agent Cards</span>
        </div>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
          Your human-centered AI team
        </h2>
        <p className="mt-2.5 max-w-3xl text-[14px] leading-6 text-slate-500">
          Internally, many specialists work together around your move from {role} toward {frontier}.
          Externally, the experience stays singular and directed through the Chief of Staff layer.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        className="grid gap-4 md:grid-cols-3"
      >
        {[
          { label: "Role anchor", value: role },
          { label: "Primary frontier", value: frontier },
          { label: "Current mission", value: buildGoal },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-[22px] border border-white/[0.07] bg-white/[0.02] p-4"
            style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)" }}
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">{item.label}</p>
            <p className="mt-2 text-[16px] font-semibold text-white">{item.value}</p>
          </div>
        ))}
      </motion.div>

      {dashboard?.agentTeam?.length ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.16 }}
          className="grid gap-4 xl:grid-cols-3"
        >
          {dashboard.agentTeam.slice(0, 3).map((agent) => (
            <div
              key={agent.id}
              className="rounded-[24px] border border-white/[0.07] bg-white/[0.02] p-4.5"
              style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)" }}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-[14px] font-semibold text-white">{agent.name}</p>
                <span className="text-[12px] font-medium text-slate-300">{agent.readiness}%</span>
              </div>
              <p className="mt-1.5 text-[12px] text-fuchsia-300">{agent.status}</p>
              <p className="mt-3 text-[13px] leading-5 text-slate-400">{agent.focus}</p>
            </div>
          ))}
        </motion.div>
      ) : null}

      {/* Cards grid */}
      <motion.div
        variants={stagger.container}
        initial="hidden"
        animate="show"
        className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
      >
        {cards.map((agent) => (
          <AgentCard key={agent.id} agent={agent} />
        ))}
      </motion.div>

      {/* Operating principle */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="rounded-[30px] border border-white/[0.07] bg-white/[0.02] p-6"
        style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05), 0 8px 32px rgba(0,0,0,0.3)" }}
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-cyan-400">Operating principle</p>
            <h3 className="mt-1.5 text-xl font-semibold text-white">One voice. Many specialists.</h3>
          </div>
          <Bell className="h-5 w-5 text-cyan-400" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Clear ownership",
              body: "Each agent has a narrow role boundary. No overlap, no repetitive output. Every agent owns its domain completely.",
            },
            {
              title: "Structured handoff",
              body: "Work flows: identity → strategy → research → execution → output → review. Clean, sequential, purposeful.",
            },
            {
              title: "Noise compression",
              body: "The Chief of Staff compresses all agent activity into one clear recommendation. No overwhelm.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4.5"
            >
              <p className="text-[15px] font-semibold text-white">{item.title}</p>
              <p className="mt-2 text-[13px] leading-5.5 text-slate-500">{item.body}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
