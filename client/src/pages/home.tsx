import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Target, Compass, Rocket, Layers3, ChevronRight, Lock, Activity,
  Sparkles, ArrowUpRight, CheckCircle2, Clock, Zap, TrendingUp,
  Globe, Star
} from "lucide-react";
import { type DashboardAgent, type DashboardOpportunity, useDashboard } from "@/hooks/use-dashboard";
import { isOnboardingComplete, useUser } from "@/hooks/use-user";
import PersonalizationLoading from "@/components/personalization-loading";

const stagger = {
  container: {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  },
  item: {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  },
};

function Card3D({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={`relative rounded-[28px] border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm ${className}`}
      style={{
        boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)",
      }}
    >
      {children}
    </motion.div>
  );
}

const opportunityData = [
  {
    title: "Launch an AI workflow copilot MVP",
    fit: "High fit",
    fitColor: "text-emerald-400",
    fitBg: "bg-emerald-500/10 border-emerald-500/20",
    horizon: "7-day sprint",
    signal: "Repeated notes about AI orchestration, ops, and builder ambition",
    progress: 78,
    gradient: "from-emerald-500/20 via-transparent to-transparent",
  },
  {
    title: 'Explore "PM to AI builder" role expansion',
    fit: "Strong adjacent",
    fitColor: "text-cyan-400",
    fitBg: "bg-cyan-500/10 border-cyan-500/20",
    horizon: "14-day exploration",
    signal: "High overlap with product sense, tool selection, and founder-style framing",
    progress: 55,
    gradient: "from-cyan-500/20 via-transparent to-transparent",
  },
  {
    title: "Package expertise into a lightweight studio offer",
    fit: "Medium-high fit",
    fitColor: "text-violet-400",
    fitBg: "bg-violet-500/10 border-violet-500/20",
    horizon: "30-day validation",
    signal: "Clear potential for advisory / systems design / product strategy positioning",
    progress: 32,
    gradient: "from-violet-500/20 via-transparent to-transparent",
  },
];

const agentList = [
  { name: "Chief of Staff", color: "bg-violet-500", status: "Orchestrating" },
  { name: "Identity Agent", color: "bg-fuchsia-500", status: "Aligned" },
  { name: "Strategy Agent", color: "bg-cyan-500", status: "Aligned" },
  { name: "Execution PM", color: "bg-emerald-500", status: "Aligned" },
  { name: "Opportunity Scout", color: "bg-amber-500", status: "Scanning" },
  { name: "Output Agent", color: "bg-rose-500", status: "Ready" },
];

const agentColorById: Record<DashboardAgent["id"], string> = {
  chief: "bg-violet-500",
  identity: "bg-fuchsia-500",
  strategy: "bg-cyan-500",
  execution: "bg-emerald-500",
  scout: "bg-amber-500",
  output: "bg-rose-500",
};

export default function HomePage({ onNavigate }: { onNavigate?: (page: "home" | "frontier" | "identity" | "onboarding" | "agents" | "ideas" | "projects" | "artifacts" | "reviews") => void }) {
  const [activeOpp, setActiveOpp] = useState(0);
  const { data: dashboard, isLoading: isDashboardLoading } = useDashboard();
  const { user } = useUser();

  const opportunities = dashboard?.opportunities ?? opportunityData;
  const frontierScore = dashboard?.frontierScore ?? 68;
  const currentRole = dashboard?.currentRole ?? "Product builder";
  const activeSprintName = dashboard?.activeSprintName ?? "7-day MVP";
  const nextAction = dashboard?.nextAction ?? "Choose one opportunity and convert it into a tight 7-day sprint.";
  const profileSummary = dashboard?.profileSummary ?? "Your AI team is ready to turn your role into adjacent opportunities.";
  const onboardingComplete = dashboard?.onboardingComplete ?? isOnboardingComplete(user);
  const frontier = user?.frontier ?? "AI systems";
  const buildGoal = user?.build ?? activeSprintName;
  const primarySkill = dashboard?.primarySkill ?? user?.skills?.split(",")[0]?.trim() ?? "Systems thinking";
  const hoursLabel = dashboard?.hoursLabel ?? user?.constraints?.hours ?? "6-8 hours this week";
  const riskLabel = dashboard?.riskLabel ?? user?.constraints?.risk ?? "Medium risk tolerance";
  const operatingMode = dashboard?.operatingMode ?? user?.constraints?.working_mode ?? "Focused written execution";
  const roleTags = onboardingComplete
    ? [currentRole, primarySkill, hoursLabel, operatingMode]
    : ["Role-first UX", "Human-led governance", "Idea-to-reality workflow", "Persistent agent team"];
  const agentStatuses = useMemo(() => {
    if (dashboard?.agentTeam?.length) {
      return dashboard.agentTeam.map((agent) => ({
        name: agent.name,
        color: agentColorById[agent.id],
        status: agent.status,
      }));
    }

    return onboardingComplete
      ? agentList
      : agentList.map((agent) => ({
          ...agent,
          status: agent.name === "Chief of Staff" ? "Waiting on intake" : "Standby",
        }));
  }, [dashboard?.agentTeam, onboardingComplete]);

  useEffect(() => {
    if (activeOpp < opportunities.length) return;
    setActiveOpp(0);
  }, [activeOpp, opportunities.length]);

  if (onboardingComplete && isDashboardLoading && !dashboard) {
    return (
      <PersonalizationLoading
        title="Loading your command center"
        description="Pulling your ranked opportunities, sprint brief, and agent status before the dashboard renders."
      />
    );
  }

  return (
    <motion.div variants={stagger.container} initial="hidden" animate="show" className="space-y-6">
      {/* Hero section */}
      <motion.div variants={stagger.item}>
        <div
          className="relative overflow-hidden rounded-[32px] p-8 lg:p-10"
          style={{
            background:
              "radial-gradient(ellipse at top left, rgba(139,92,246,0.25) 0%, transparent 50%), radial-gradient(ellipse at top right, rgba(34,211,238,0.15) 0%, transparent 45%), rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), 0 0 0 1px rgba(0,0,0,0.2), 0 32px 64px rgba(0,0,0,0.5)",
          }}
        >
          {/* Decorative orb */}
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-600/10 blur-3xl" />
          <div className="absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-cyan-500/8 blur-3xl" />

          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/8 px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-cyan-300">Command Center</span>
              </div>
              <h2 className="text-4xl font-semibold tracking-tight text-white lg:text-5xl">
                Keep your role.{" "}
                <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                  Expand your frontier.
                </span>
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-400">
                {profileSummary}
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {roleTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-[13px] text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Today's move card */}
            <div
              className="min-w-[300px] rounded-[24px] border border-white/[0.08] p-5"
              style={{
                background: "rgba(0,0,0,0.4)",
                backdropFilter: "blur(20px)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
              }}
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[12px] font-medium text-slate-400">Today's most valuable move</span>
                <Target className="h-4 w-4 text-cyan-400" />
              </div>
              <div
                className="rounded-2xl border border-white/[0.06] p-4"
                style={{ background: "rgba(255,255,255,0.03)" }}
              >
                <div className="mb-1 flex items-center gap-2">
                  <Zap className="h-3.5 w-3.5 text-violet-400" />
                  <span className="text-[11px] font-medium uppercase tracking-wider text-violet-400">Priority action</span>
                </div>
                <p className="mt-2 text-[15px] font-semibold text-white">
                  {onboardingComplete ? "Start your prioritized sprint" : "Complete your strategic intake"}
                </p>
                <p className="mt-2 text-[13px] leading-5 text-slate-500">
                  {nextAction}
                </p>
                <button
                  data-testid="button-open-sprint"
                  onClick={() => onNavigate?.(onboardingComplete ? "projects" : "onboarding")}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-slate-950 transition hover:bg-slate-100"
                >
                  {onboardingComplete ? "Open sprint" : "Start onboarding"} <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats row */}
      <motion.div variants={stagger.item} className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Current role",
            value: currentRole,
            note: onboardingComplete ? `Primary wedge: ${primarySkill}` : "Systems, tools & execution",
            icon: Layers3,
            color: "text-violet-400",
            glow: "bg-violet-500/10",
          },
          {
            label: "Frontier score",
            value: `${frontierScore} / 100`,
            note: onboardingComplete ? `Adjacency into ${frontier}` : "High adjacency to AI builder & founder paths",
            icon: Compass,
            color: "text-cyan-400",
            glow: "bg-cyan-500/10",
          },
          {
            label: "Active sprint",
            value: activeSprintName,
            note: onboardingComplete ? `${buildGoal} shaped to fit ${hoursLabel}` : "1 project · 3 outputs this week",
            icon: Rocket,
            color: "text-emerald-400",
            glow: "bg-emerald-500/10",
          },
        ].map(({ label, value, note, icon: Icon, color, glow }) => (
          <Card3D key={label} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[12px] text-slate-500">{label}</p>
                <p className="mt-3 text-3xl font-semibold tracking-tight text-white">{value}</p>
                <p className="mt-2 text-[13px] leading-5 text-slate-500">{note}</p>
              </div>
              <div className={`rounded-2xl ${glow} p-2.5`}>
                <Icon className={`h-5 w-5 ${color}`} />
              </div>
            </div>
          </Card3D>
        ))}
      </motion.div>

      {/* Main content grid */}
      <motion.div variants={stagger.item} className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        {/* Opportunities */}
        <Card3D className="p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-cyan-400">Opportunity Engine</p>
              <h3 className="mt-1.5 text-xl font-semibold text-white">Ranked opportunities</h3>
            </div>
            <TrendingUp className="h-5 w-5 text-slate-600" />
          </div>
          <div className="space-y-3">
            {opportunities.map((item: DashboardOpportunity, idx: number) => (
              <motion.div
                key={item.title}
                data-testid={`opportunity-card-${idx}`}
                onClick={() => setActiveOpp(idx)}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className={`relative cursor-pointer overflow-hidden rounded-2xl border p-4 transition-all duration-200 ${
                  activeOpp === idx
                    ? "border-white/15 bg-white/[0.06]"
                    : "border-white/[0.06] bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.04]"
                }`}
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-r ${item.gradient} transition-opacity duration-300`}
                  style={{ opacity: activeOpp === idx ? 1 : 0 }}
                />
                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <p className="text-[11px] text-slate-600">0{idx + 1}</p>
                      <h4 className="mt-0.5 text-[14px] font-semibold text-white">{item.title}</h4>
                      <div className="mt-1.5 flex items-center gap-2">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${item.fitBg} ${item.fitColor}`}>
                          {item.fit}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-slate-600">
                          <Clock className="h-3 w-3" /> {item.horizon}
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className={`h-4 w-4 shrink-0 transition-colors ${activeOpp === idx ? "text-slate-300" : "text-slate-700"}`} />
                  </div>
                  <p className="mt-2.5 text-[12px] leading-5 text-slate-500">{item.signal}</p>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-600">Frontier fit</span>
                      <span className={item.fitColor}>{item.progress}%</span>
                    </div>
                    <div className="mt-1.5 h-1 rounded-full bg-white/[0.05]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.progress}%` }}
                        transition={{ duration: 1, delay: 0.3 + idx * 0.1, ease: "easeOut" }}
                        className={`h-full rounded-full bg-gradient-to-r ${
                          idx === 0
                            ? "from-emerald-500 to-emerald-400"
                            : idx === 1
                            ? "from-cyan-500 to-cyan-400"
                            : "from-violet-500 to-violet-400"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </Card3D>

        {/* Right column */}
        <div className="space-y-5">
          {/* Agent team */}
          <Card3D className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-fuchsia-400">My Team</p>
                <h3 className="mt-1 text-[17px] font-semibold text-white">Agent team snapshot</h3>
              </div>
              <div className="flex -space-x-2">
                {agentStatuses.slice(0, 4).map((a) => (
                  <div key={a.name} className={`h-6 w-6 rounded-full ${a.color} border-2 border-black/80 ring-1 ring-white/10`} />
                ))}
              </div>
            </div>
            <div className="space-y-2">
              {agentStatuses.map((agent) => (
                <div
                  key={agent.name}
                  data-testid={`agent-row-${agent.name.replace(/\s+/g, "-").toLowerCase()}`}
                  className="flex items-center justify-between rounded-xl border border-white/[0.05] bg-white/[0.02] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`h-2 w-2 rounded-full ${agent.color}`} />
                    <span className="text-[13px] font-medium text-slate-200">{agent.name}</span>
                  </div>
                  <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-400">
                    {agent.status}
                  </span>
                </div>
              ))}
            </div>
          </Card3D>

          {/* Governance */}
          <Card3D className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-slate-500">Governance</p>
                <h3 className="mt-1 text-[17px] font-semibold text-white">Human-led approvals</h3>
              </div>
              <Lock className="h-4.5 w-4.5 text-cyan-400" />
            </div>
            <div className="space-y-2.5">
              {[
                "No high-risk action executes without your approval",
                "All recommendations explain why they matter to you",
                "One clear next step — not agent noise",
              ].map((rule) => (
                <div key={rule} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                  <p className="text-[13px] leading-5 text-slate-500">{rule}</p>
                </div>
              ))}
            </div>
          </Card3D>

          <Card3D className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-cyan-400">Operating Brief</p>
                <h3 className="mt-1 text-[17px] font-semibold text-white">How the system should work with you</h3>
              </div>
              <Globe className="h-4.5 w-4.5 text-cyan-400" />
            </div>
            <div className="space-y-2.5">
              {[
                { label: "Primary skill", value: primarySkill },
                { label: "Weekly capacity", value: hoursLabel },
                { label: "Risk posture", value: riskLabel },
                { label: "Working mode", value: operatingMode },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-start justify-between gap-4 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3.5 py-3"
                >
                  <span className="text-[12px] text-slate-500">{item.label}</span>
                  <span className="max-w-[60%] text-right text-[12px] font-medium leading-5 text-slate-200">{item.value}</span>
                </div>
              ))}
            </div>
          </Card3D>

          {/* Quick insight */}
          <Card3D className="overflow-hidden p-6">
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background: "radial-gradient(ellipse at bottom right, rgba(139,92,246,0.3), transparent 70%)",
              }}
            />
            <div className="relative">
              <div className="mb-3 flex items-center gap-2">
                <Star className="h-4 w-4 text-amber-400" />
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-amber-400">Why now</p>
              </div>
              <p className="text-[14px] leading-6 text-slate-300">
                {onboardingComplete
                  ? `Your strongest wedge is ${primarySkill.toLowerCase()}. The system should use it to make ${activeSprintName.toLowerCase()} smaller, faster, and easier to validate.`
                  : "Most people only see the job they entered with, not the nearby territory their capabilities could unlock."}
              </p>
              <p className="mt-3 text-[11px] text-slate-600">
                {onboardingComplete ? "Personalized from your intake" : "Autochthon V1.0 manifesto"}
              </p>
            </div>
          </Card3D>
        </div>
      </motion.div>
    </motion.div>
  );
}
