import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Rocket,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  Flame,
  Target,
  Sparkles,
} from "lucide-react";
import { useDashboard } from "@/hooks/use-dashboard";
import { useProjects } from "@/hooks/use-projects";
import { isOnboardingComplete, useUser } from "@/hooks/use-user";
import PersonalizationLoading from "@/components/personalization-loading";
import type { Sprint, TaskStatus } from "@shared/projects";

type Page = "home" | "frontier" | "identity" | "onboarding" | "agents" | "ideas" | "projects" | "artifacts" | "reviews";

const defaultSprints: Sprint[] = [
  {
    id: 1,
    name: "7-Day AI Copilot MVP",
    description: "Scope and ship the first version of the AI workflow copilot. Focus: problem statement, landing page, and clickable prototype.",
    status: "active",
    progress: 62,
    daysLeft: 3,
    output: "Landing page + prototype",
    gradient: "from-violet-600 via-fuchsia-500 to-cyan-500",
    glow: "rgba(139,92,246,0.25)",
    tasks: [
      { id: 1, label: "Define core problem statement", status: "done", owner: "You" },
      { id: 2, label: "Write user persona brief", status: "done", owner: "Identity Agent" },
      { id: 3, label: "Sketch 3 wireframe concepts", status: "active", owner: "You" },
      { id: 4, label: "Write landing page copy", status: "active", owner: "Output Agent" },
      { id: 5, label: "Build clickable Figma prototype", status: "pending", owner: "You" },
      { id: 6, label: "Share with 5 potential users", status: "pending", owner: "You" },
    ],
  },
  {
    id: 2,
    name: "Role Expansion Research",
    description: "Explore 3 adjacent role hypotheses: AI Builder, Operator-Founder, and Advisor. Validate fit through interviews and output.",
    status: "upcoming",
    progress: 0,
    daysLeft: 14,
    output: "Role hypothesis report",
    gradient: "from-cyan-500 to-sky-600",
    glow: "rgba(34,211,238,0.2)",
    tasks: [
      { id: 7, label: "Define 3 role hypotheses", status: "pending", owner: "Strategy Agent" },
      { id: 8, label: "Interview 2 people in each role", status: "pending", owner: "You" },
      { id: 9, label: "Score each path by frontier fit", status: "pending", owner: "Strategy Agent" },
      { id: 10, label: "Write final recommendation memo", status: "pending", owner: "Output Agent" },
    ],
  },
  {
    id: 3,
    name: "Workshop Offer Validation",
    description: "Test demand for a 2-hour 'AI Work System Design' workshop. Goal: 3 paid signups or strong qualitative validation.",
    status: "upcoming",
    progress: 0,
    daysLeft: 30,
    output: "3 paid signups or pivot",
    gradient: "from-amber-400 to-orange-500",
    glow: "rgba(251,191,36,0.2)",
    tasks: [
      { id: 11, label: "Draft workshop curriculum", status: "pending", owner: "You" },
      { id: 12, label: "Create waitlist landing page", status: "pending", owner: "Output Agent" },
      { id: 13, label: "Reach out to 20 target contacts", status: "pending", owner: "You" },
      { id: 14, label: "Run pilot session with 5 people", status: "pending", owner: "You" },
    ],
  },
];

const taskStatusConfig: Record<TaskStatus, { icon: typeof CheckCircle2; color: string }> = {
  done: { icon: CheckCircle2, color: "text-emerald-400" },
  active: { icon: Flame, color: "text-amber-400" },
  pending: { icon: Circle, color: "text-slate-600" },
  blocked: { icon: AlertCircle, color: "text-rose-400" },
};

const stagger = {
  container: { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } },
  item: { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } },
};

const nextTaskStatus: Record<TaskStatus, TaskStatus> = {
  pending: "active",
  active: "done",
  done: "blocked",
  blocked: "pending",
};

function SprintCard({
  sprint,
  onAdvanceTask,
  isSaving,
}: {
  sprint: Sprint;
  onAdvanceTask: (sprintId: number, taskId: number, status: TaskStatus) => void;
  isSaving: boolean;
}) {
  const [open, setOpen] = useState(sprint.status === "active");
  const doneTasks = sprint.tasks.filter((t) => t.status === "done").length;

  return (
    <motion.div
      variants={stagger.item}
      data-testid={`sprint-card-${sprint.id}`}
      className="overflow-hidden rounded-[28px] border border-white/[0.07] bg-white/[0.02]"
      style={{
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05), 0 8px 32px rgba(0,0,0,0.3)",
      }}
    >
      <div
        className="h-1"
        style={{
          background: `linear-gradient(to right, ${sprint.gradient.includes("violet") ? "rgb(139,92,246)" : sprint.gradient.includes("cyan") ? "rgb(34,211,238)" : "rgb(251,191,36)"}, transparent)`,
          opacity: sprint.status === "active" ? 1 : 0.4,
        }}
      />

      <div className="p-6">
        <div className="flex items-start gap-4">
          <div
            className="relative mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
            style={{
              background: `radial-gradient(ellipse, ${sprint.glow}, transparent 70%)`,
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <Rocket className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-[17px] font-semibold text-white">{sprint.name}</h3>
                <p className="mt-0.5 text-[13px] text-slate-500">{sprint.description}</p>
              </div>
              <div className="flex items-center gap-2">
                {sprint.source === "autopilot" && (
                  <span className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-300">
                    Autopilot
                  </span>
                )}
                <span
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                    sprint.status === "active"
                      ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                      : sprint.status === "completed"
                        ? "border-violet-500/20 bg-violet-500/10 text-violet-300"
                        : "border-slate-600/30 bg-slate-700/20 text-slate-400"
                  }`}
                >
                  {sprint.status === "active" ? "Active" : sprint.status === "completed" ? "Completed" : "Upcoming"}
                </span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-[12px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-600" />
                {sprint.daysLeft} days
              </span>
              <span className="flex items-center gap-1.5">
                <Target className="h-3.5 w-3.5 text-slate-600" />
                {sprint.output}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-slate-600" />
                {doneTasks}/{sprint.tasks.length} tasks
              </span>
            </div>

            {sprint.status === "active" && (
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="text-slate-600">Sprint progress</span>
                  <span className="font-semibold text-white">{sprint.progress}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/[0.05]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${sprint.progress}%` }}
                    transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                    className={`h-full rounded-full bg-gradient-to-r ${sprint.gradient}`}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <button
          data-testid={`toggle-tasks-${sprint.id}`}
          onClick={() => setOpen(!open)}
          className="mt-4 flex w-full items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-2.5 text-left transition hover:border-white/10 hover:bg-white/[0.04]"
        >
          <span className="text-[12px] font-medium text-slate-400">Tasks ({doneTasks}/{sprint.tasks.length} complete)</span>
          {open ? <ChevronUp className="h-3.5 w-3.5 text-slate-600" /> : <ChevronDown className="h-3.5 w-3.5 text-slate-600" />}
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="mt-3 space-y-1.5">
                {sprint.tasks.map((task) => {
                  const cfg = taskStatusConfig[task.status];
                  const StatusIcon = cfg.icon;
                  return (
                    <div
                      key={task.id}
                      data-testid={`task-${task.id}`}
                      className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3.5 py-2.5"
                    >
                      <StatusIcon className={`h-4 w-4 shrink-0 ${cfg.color}`} />
                      <p
                        className={`flex-1 text-[13px] ${
                          task.status === "done" ? "text-slate-600 line-through" : "text-slate-300"
                        }`}
                      >
                        {task.label}
                      </p>
                      <button
                        data-testid={`advance-task-${sprint.id}-${task.id}`}
                        onClick={() => onAdvanceTask(sprint.id, task.id, nextTaskStatus[task.status])}
                        disabled={isSaving}
                        className="rounded-lg border border-white/[0.06] bg-white/[0.03] px-2 py-1 text-[10px] uppercase tracking-wide text-slate-400 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {task.status === "pending" ? "Start" : task.status === "active" ? "Done" : task.status === "done" ? "Block" : "Reset"}
                      </button>
                      <span className="text-[11px] text-slate-600">{task.owner}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function ProjectsPage({ onNavigate }: { onNavigate?: (page: Page) => void }) {
  const { data: dashboard, isLoading: isDashboardLoading } = useDashboard();
  const { data: projects, isLoading: isProjectsLoading, updateTask, isSaving } = useProjects();
  const { user } = useUser();

  const onboardingComplete = isOnboardingComplete(user);
  const activeSprintName = dashboard?.activeSprintName || "7-day MVP";
  const buildGoal = user?.build || activeSprintName;
  const frontier = user?.frontier || "AI systems";
  const hoursLabel = dashboard?.hoursLabel ?? user?.constraints?.hours ?? "6-8 hours this week";
  const sprints: Sprint[] = Array.isArray(projects) && projects.length > 0
    ? projects
    : Array.isArray(dashboard?.sprints)
      ? dashboard.sprints
      : defaultSprints;
  const totalTasks = sprints.reduce((sum, sprint) => sum + sprint.tasks.length, 0);
  const completedTasks = sprints.reduce(
    (sum, sprint) => sum + sprint.tasks.filter((task) => task.status === "done").length,
    0,
  );
  const activeSprints = sprints.filter((sprint) => sprint.status === "active").length;
  const upcomingSprints = sprints.filter((sprint) => sprint.status === "upcoming").length;

  if (onboardingComplete && (isDashboardLoading || isProjectsLoading) && !dashboard && !projects) {
    return (
      <PersonalizationLoading
        title="Loading your sprint workspace"
        description="Syncing sprint scope, task owners, and output targets from your onboarding profile."
      />
    );
  }

  return (
    <div className="space-y-6">
      {!onboardingComplete && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[24px] border border-violet-500/20 bg-violet-500/8 p-5"
          style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)" }}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="pr-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-violet-300">Projects setup</p>
              <p className="mt-1 text-[14px] leading-6 text-slate-300">
                Complete onboarding to personalize your sprint scope and generate role-specific task recommendations.
              </p>
            </div>
            <button
              data-testid="button-complete-onboarding"
              onClick={() => onNavigate?.("onboarding")}
              className="inline-flex items-center gap-2 rounded-xl border border-violet-300/30 bg-violet-300/10 px-4 py-2 text-[13px] font-medium text-violet-100 transition hover:bg-violet-300/15"
            >
              <Sparkles className="h-4 w-4" />
              Complete onboarding
            </button>
          </div>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/8 px-3 py-1.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-300">Projects</span>
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">Active sprints & projects</h2>
            <p className="mt-2 text-[14px] leading-6 text-slate-500">
              {onboardingComplete
                ? `Each sprint now reflects your stated build, frontier, and weekly capacity. Current focus: ${buildGoal}.`
                : "Each sprint is a scoped time-box with clear owners, outputs, and review checkpoints."}
            </p>
          </div>
          <button
            data-testid="button-new-sprint"
            onClick={() => onNavigate?.("frontier")}
            className="shrink-0 flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.04] px-4 py-2.5 text-[13px] font-medium text-slate-300 transition hover:border-white/15 hover:text-white"
          >
            <Plus className="h-4 w-4" />
            Launch autopilot
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        className="grid gap-4 sm:grid-cols-3"
      >
        {[
          { label: "Active sprints", value: String(activeSprints), sub: activeSprintName, color: "text-emerald-400", bg: "bg-emerald-500/10" },
          { label: "Upcoming", value: String(upcomingSprints), sub: onboardingComplete ? `Next frontier: ${frontier}` : "Ready to activate", color: "text-cyan-400", bg: "bg-cyan-500/10" },
          { label: "Total tasks", value: String(totalTasks), sub: `${completedTasks} completed`, color: "text-violet-400", bg: "bg-violet-500/10" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[22px] border border-white/[0.07] bg-white/[0.02] p-4"
            style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)" }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[12px] text-slate-500">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold text-white">{stat.value}</p>
                <p className="mt-1 text-[12px] text-slate-600">
                  {stat.label === "Active sprints" && onboardingComplete ? `${stat.sub} · ${hoursLabel}` : stat.sub}
                </p>
              </div>
              <div className={`rounded-xl ${stat.bg} p-2`}>
                <Rocket className={`h-4 w-4 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      <motion.div variants={stagger.container} initial="hidden" animate="show" className="space-y-5">
        {sprints.map((sprint) => (
          <SprintCard
            key={sprint.id}
            sprint={sprint}
            isSaving={isSaving}
            onAdvanceTask={(sprintId, taskId, status) => {
              void updateTask({ sprintId, taskId, status });
            }}
          />
        ))}
      </motion.div>
    </div>
  );
}
