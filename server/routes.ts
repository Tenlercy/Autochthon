import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { onboardingSchema } from "@shared/schema";
import type { User } from "@shared/schema";
import {
  buildIdentitySummary,
  createEmptyIdentityProfile,
  normalizeIdentityProfile,
  splitTextList,
  updateIdentityProfileSchema,
  updateUserProfileSchema,
  type IdentityProfile,
} from "@shared/identity";
import {
  createIdeaSchema,
  updateIdeaSchema,
  type Idea,
  type IdeaStatus,
} from "@shared/ideas";
import {
  createAutopilotSprintSchema,
  updateTaskSchema,
  type Sprint,
  type SprintTask,
  type SprintTask as ProjectTask,
} from "@shared/projects";
import {
  createArtifactSchema,
  createArtifactScaffold,
  updateArtifactSchema,
  type Artifact,
  type ArtifactType,
} from "@shared/artifacts";
import {
  createReviewSchema,
  summarizeReviewEffect,
  type Review,
} from "@shared/reviews";

type OnboardingConstraints = {
  hours?: string | null;
  risk?: string | null;
  working_mode?: string | null;
  no_ai?: string | null;
};

type SprintPlan = Sprint;

type AgentStatus = {
  id: "chief" | "identity" | "strategy" | "execution" | "scout" | "output";
  name: string;
  status: string;
  focus: string;
  readiness: number;
};

type SafeUser = Omit<User, "password">;
type UserOnboardingState = {
  onboarding_complete?: boolean | "true" | "false" | null;
};
const CURRENT_USERNAME = "demo";

function normalizeString(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeConstraints(value: unknown): OnboardingConstraints | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const normalized: OnboardingConstraints = {
    hours: normalizeString((value as Record<string, unknown>).hours),
    risk: normalizeString((value as Record<string, unknown>).risk),
    working_mode: normalizeString((value as Record<string, unknown>).working_mode),
    no_ai: normalizeString((value as Record<string, unknown>).no_ai),
  };

  return Object.values(normalized).some(Boolean) ? normalized : null;
}

function normalizeOnboardingData(data: unknown): Partial<User> {
  if (!data || typeof data !== "object" || Array.isArray(data)) return {};

  const values = data as Record<string, unknown>;

  return {
    role: normalizeString(values.role),
    years: normalizeString(values.years),
    domain: normalizeString(values.domain),
    self_desc: normalizeString(values.self_desc),
    become: normalizeString(values.become),
    build: normalizeString(values.build),
    frontier: normalizeString(values.frontier),
    portfolio: normalizeString(values.portfolio),
    past_projects: normalizeString(values.past_projects),
    skills: normalizeString(values.skills),
    constraints: normalizeConstraints(values.constraints),
  };
}

function getCurrentUser() {
  return storage.getOrCreateUser(CURRENT_USERNAME);
}

function getIdentityProfile(user: User): IdentityProfile {
  const stored = normalizeIdentityProfile(user.identity_profile);

  return {
    skills: stored.skills.length > 0 ? stored.skills : splitTextList(user.skills),
    priorRoles: stored.priorRoles,
    projects: stored.projects.length > 0 ? stored.projects : splitTextList(user.past_projects),
    interests: stored.interests,
    ambitionAreas: stored.ambitionAreas.length > 0
      ? stored.ambitionAreas
      : splitTextList([user.become, user.frontier].filter(Boolean).join("\n")),
    proofAssets: stored.proofAssets.length > 0
      ? stored.proofAssets
      : splitTextList(user.portfolio),
    preferredArtifactTypes: stored.preferredArtifactTypes,
  };
}

function syncLegacyUserFields(user: User, profile: IdentityProfile): Partial<User> {
  return {
    skills: profile.skills.length > 0 ? profile.skills.join(", ") : user.skills ?? null,
    past_projects: profile.projects.length > 0 ? profile.projects.join("\n") : user.past_projects ?? null,
    portfolio: profile.proofAssets.length > 0 ? profile.proofAssets.join("\n") : user.portfolio ?? null,
  };
}

function isOnboardingComplete(user: UserOnboardingState | null | undefined) {
  return (
    user?.onboarding_complete === true ||
    user?.onboarding_complete === "true"
  );
}

function getActiveSprintName(user: User) {
  if (user.build) return "7-day launch sprint";
  if (user.frontier) return `Explore ${user.frontier}`;
  return "7-day MVP";
}

function getNextAction(user: User) {
  if (!isOnboardingComplete(user)) {
    return "Complete onboarding so your agents can personalize opportunities and the first sprint.";
  }

  if (user.build) {
    return `Turn "${user.build}" into this week's sprint scope and first shippable output.`;
  }

  if (user.frontier) {
    return `Pressure-test ${user.frontier} with one small experiment this week.`;
  }

  return "Choose one opportunity and convert it into a tight 7-day sprint.";
}

function getPrimarySkill(user: User) {
  return user.skills?.split(",")[0]?.trim() || "your core strength";
}

function getUserConstraints(user: User): OnboardingConstraints {
  return normalizeConstraints(user.constraints) ?? {};
}

function getHoursLabel(user: User) {
  const hours = getUserConstraints(user).hours;
  if (!hours) return "6-8 hours this week";

  const trimmed = hours.trim();
  if (/\bhour/i.test(trimmed)) return trimmed;
  if (/^\d+(\.\d+)?$/.test(trimmed)) return `${trimmed} hours this week`;
  if (/^\d+(\.\d+)?\s*-\s*\d+(\.\d+)?$/.test(trimmed)) return `${trimmed} hours this week`;

  return trimmed;
}

function getRiskLabel(user: User) {
  const risk = getUserConstraints(user).risk;
  return risk ? risk.trim() : "Medium risk tolerance";
}

function getOperatingMode(user: User) {
  const workingMode = getUserConstraints(user).working_mode;
  return workingMode ? workingMode.trim() : "Focused written execution";
}

function buildProfileSignals(user: User) {
  return {
    primarySkill: getPrimarySkill(user),
    hoursLabel: getHoursLabel(user),
    riskLabel: getRiskLabel(user),
    operatingMode: getOperatingMode(user),
  };
}

function buildAgentTeam(user: User): AgentStatus[] {
  const onboardingComplete = isOnboardingComplete(user);
  const role = user.role || "Product builder";
  const frontier = user.frontier || "AI systems";
  const buildGoal = user.build || "7-day MVP";
  const primarySkill = getPrimarySkill(user);
  const nextAction = getNextAction(user);

  if (!onboardingComplete) {
    return [
      {
        id: "chief",
        name: "Chief of Staff",
        status: "Waiting on intake",
        focus: "Collect the signals needed to route work cleanly.",
        readiness: 24,
      },
      {
        id: "identity",
        name: "Identity Agent",
        status: "Standby",
        focus: "Needs your current role, strengths, and constraints.",
        readiness: 18,
      },
      {
        id: "strategy",
        name: "Strategy Agent",
        status: "Standby",
        focus: "Will rank paths after your frontier and ambition are clear.",
        readiness: 16,
      },
      {
        id: "execution",
        name: "Execution PM",
        status: "Standby",
        focus: "Will scope the first sprint after onboarding completes.",
        readiness: 14,
      },
      {
        id: "scout",
        name: "Opportunity Scout",
        status: "Standby",
        focus: "Will scan once it knows what kind of opportunities matter.",
        readiness: 12,
      },
      {
        id: "output",
        name: "Output Agent",
        status: "Standby",
        focus: "Will draft assets once strategy and sprint scope exist.",
        readiness: 10,
      },
    ];
  }

  return [
    {
      id: "chief",
      name: "Chief of Staff",
      status: "Routing today's move",
      focus: nextAction,
      readiness: 96,
    },
    {
      id: "identity",
      name: "Identity Agent",
      status: "Profile calibrated",
      focus: `Maintaining your ${role.toLowerCase()} profile with ${primarySkill.toLowerCase()} as the wedge.`,
      readiness: 92,
    },
    {
      id: "strategy",
      name: "Strategy Agent",
      status: "Ranking frontier bets",
      focus: `Comparing ${frontier} against your current role and constraints.`,
      readiness: 90,
    },
    {
      id: "execution",
      name: "Execution PM",
      status: "Scoping sprint",
      focus: `Breaking "${buildGoal}" into a 7-day plan with clear approvals.`,
      readiness: 88,
    },
    {
      id: "scout",
      name: "Opportunity Scout",
      status: "Scanning channels",
      focus: `Looking for openings, people, and proof points around ${frontier}.`,
      readiness: 84,
    },
    {
      id: "output",
      name: "Output Agent",
      status: "Drafting assets",
      focus: `Preparing external-facing artifacts that support ${buildGoal.toLowerCase()}.`,
      readiness: 82,
    },
  ];
}

function buildSprintPlan(user: User): SprintPlan[] {
  const onboardingComplete = isOnboardingComplete(user);
  const buildGoal = user.build || "Launch an AI workflow copilot MVP";
  const frontier = user.frontier || "AI systems";
  const role = user.role || "Product builder";
  const primarySkill = getPrimarySkill(user);
  const constraints = getUserConstraints(user);
  const hoursLabel = getHoursLabel(user);
  const workingMode = constraints.working_mode || "focused written execution";
  const risk = constraints.risk || "medium";

  return [
    {
      id: 1,
      name: onboardingComplete ? getActiveSprintName(user) : "7-Day AI Copilot MVP",
      description:
        onboardingComplete
          ? `Translate "${buildGoal}" into a tight one-week sprint that fits ${hoursLabel} and favors ${workingMode}.`
          : "Scope and ship the first version of the AI workflow copilot. Focus: problem statement, landing page, and clickable prototype.",
      status: "active",
      progress: onboardingComplete ? 34 : 62,
      daysLeft: 7,
      output: onboardingComplete ? "Sprint brief + first shippable asset" : "Landing page + prototype",
      gradient: "from-violet-600 via-fuchsia-500 to-cyan-500",
      glow: "rgba(139,92,246,0.25)",
      tasks: onboardingComplete
        ? [
            { id: 1, label: `Define the narrowest version of "${buildGoal}" you can ship in 7 days`, status: "done", owner: "Strategy Agent" },
            { id: 2, label: `Write a user brief anchored in your ${role} background`, status: "active", owner: "Identity Agent" },
            { id: 3, label: `Create the first asset using ${primarySkill} as the wedge`, status: "active", owner: "You" },
            { id: 4, label: `Draft launch copy and positioning for a ${risk.toLowerCase()}-risk test`, status: "pending", owner: "Output Agent" },
            { id: 5, label: `Schedule one feedback loop that fits ${hoursLabel}`, status: "pending", owner: "Execution PM" },
            { id: 6, label: "Approve the sprint brief before agents generate more outputs", status: "pending", owner: "You" },
          ]
        : [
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
      name: onboardingComplete ? `Explore ${frontier}` : "Role Expansion Research",
      description:
        onboardingComplete
          ? `Run a lightweight exploration sprint to test whether ${frontier} is the right adjacent path from ${role}.`
          : "Explore 3 adjacent role hypotheses: AI Builder, Operator-Founder, and Advisor. Validate fit through interviews and output.",
      status: "upcoming",
      progress: 0,
      daysLeft: 14,
      output: onboardingComplete ? "Frontier experiment memo" : "Role hypothesis report",
      gradient: "from-cyan-500 to-sky-600",
      glow: "rgba(34,211,238,0.2)",
      tasks: onboardingComplete
        ? [
            { id: 7, label: `Define one concrete bet inside ${frontier}`, status: "pending", owner: "Strategy Agent" },
            { id: 8, label: "Identify two people or products already winning in that space", status: "pending", owner: "Opportunity Scout" },
            { id: 9, label: `Score the path against your stated constraints and ${hoursLabel}`, status: "pending", owner: "Execution PM" },
            { id: 10, label: "Write a keep/pivot recommendation memo", status: "pending", owner: "Output Agent" },
          ]
        : [
            { id: 7, label: "Define 3 role hypotheses", status: "pending", owner: "Strategy Agent" },
            { id: 8, label: "Interview 2 people in each role", status: "pending", owner: "You" },
            { id: 9, label: "Score each path by frontier fit", status: "pending", owner: "Strategy Agent" },
            { id: 10, label: "Write final recommendation memo", status: "pending", owner: "Output Agent" },
          ],
    },
    {
      id: 3,
      name: onboardingComplete ? `Package ${primarySkill}` : "Workshop Offer Validation",
      description:
        onboardingComplete
          ? `Turn ${primarySkill} into a lightweight offer or repeatable artifact that compounds your main build.`
          : "Test demand for a 2-hour 'AI Work System Design' workshop. Goal: 3 paid signups or strong qualitative validation.",
      status: "upcoming",
      progress: 0,
      daysLeft: 30,
      output: onboardingComplete ? "Offer draft + validation target" : "3 paid signups or pivot",
      gradient: "from-amber-400 to-orange-500",
      glow: "rgba(251,191,36,0.2)",
      tasks: onboardingComplete
        ? [
            { id: 11, label: `Describe the transformation buyers get from ${primarySkill}`, status: "pending", owner: "You" },
            { id: 12, label: "Draft a one-page offer with clear scope and boundaries", status: "pending", owner: "Output Agent" },
            { id: 13, label: "Pick 10 warm contacts or channels for validation", status: "pending", owner: "Opportunity Scout" },
            { id: 14, label: "Run a small demand test before expanding scope", status: "pending", owner: "Execution PM" },
          ]
        : [
            { id: 11, label: "Draft workshop curriculum", status: "pending", owner: "You" },
            { id: 12, label: "Create waitlist landing page", status: "pending", owner: "Output Agent" },
            { id: 13, label: "Reach out to 20 target contacts", status: "pending", owner: "You" },
            { id: 14, label: "Run pilot session with 5 people", status: "pending", owner: "You" },
          ],
    },
  ];
}

function getSprintProgress(tasks: ProjectTask[]) {
  const total = tasks.length;
  if (total === 0) return 0;

  const weighted = tasks.reduce((sum, task) => {
    if (task.status === "done") return sum + 1;
    if (task.status === "active") return sum + 0.5;
    if (task.status === "blocked") return sum + 0.15;
    return sum;
  }, 0);

  return Math.round((weighted / total) * 100);
}

function mergePersistedSprints(previousSprints: SprintPlan[], nextSprints: SprintPlan[]) {
  const previousById = new Map(previousSprints.map((sprint) => [sprint.id, sprint]));

  const mergedSeededSprints = nextSprints.map((sprint) => {
    const previous = previousById.get(sprint.id);
    if (!previous) return sprint;

    const previousTasks = new Map(previous.tasks.map((task) => [task.id, task]));
    const tasks = sprint.tasks.map((task) => {
      const previousTask = previousTasks.get(task.id);
      return previousTask ? { ...task, status: previousTask.status } : task;
    });

    return {
      ...sprint,
      tasks,
      progress: getSprintProgress(tasks),
    };
  });

  const seededIds = new Set(nextSprints.map((sprint) => sprint.id));
  const customSprints = previousSprints.filter((sprint) => !seededIds.has(sprint.id));

  return [...customSprints, ...mergedSeededSprints];
}

async function createAutopilotSprint(user: User, input: { targetId: string; targetTitle: string; targetWhy: string }) {
  const sprintId = await storage.allocateSprintId();
  const taskIds = await storage.allocateTaskIds(5);
  const role = user.role || "Product builder";
  const primarySkill = getPrimarySkill(user);
  const hoursLabel = getHoursLabel(user);
  const target = input.targetTitle.trim();

  return {
    id: sprintId,
    name: `Autopilot: ${target}`,
    description: `Auto-generated sprint that turns ${target} into a concrete execution lane from your ${role.toLowerCase()} base.`,
    status: "active" as const,
    progress: 0,
    daysLeft: 7,
    output: `${target} brief + first proof-of-work asset`,
    gradient: input.targetId.includes("advisor")
      ? "from-amber-400 to-orange-500"
      : input.targetId.includes("operator")
        ? "from-emerald-400 via-teal-400 to-cyan-500"
        : "from-violet-600 via-fuchsia-500 to-cyan-500",
    glow: input.targetId.includes("advisor")
      ? "rgba(251,191,36,0.2)"
      : input.targetId.includes("operator")
        ? "rgba(52,211,153,0.22)"
        : "rgba(139,92,246,0.25)",
    source: "autopilot" as const,
    tasks: [
      {
        id: taskIds[0],
        label: `Write the narrowest success definition for ${target}`,
        status: "active" as const,
        owner: "Strategy Agent",
      },
      {
        id: taskIds[1],
        label: `Translate your ${primarySkill.toLowerCase()} into a usable wedge for this path`,
        status: "pending" as const,
        owner: "Identity Agent",
      },
      {
        id: taskIds[2],
        label: `Draft the first artifact implied by this move`,
        status: "pending" as const,
        owner: "Output Agent",
      },
      {
        id: taskIds[3],
        label: `Schedule one feedback loop that fits ${hoursLabel}`,
        status: "pending" as const,
        owner: "Execution PM",
      },
      {
        id: taskIds[4],
        label: input.targetWhy,
        status: "pending" as const,
        owner: "You",
      },
    ],
  };
}

function buildOpportunities(user: User) {
  const onboardingComplete = isOnboardingComplete(user);
  const topFrontier = user.frontier || "AI systems";
  const buildGoal = user.build || "Launch an AI workflow copilot MVP";
  const currentRole = user.role || "Product builder";
  const domain = user.domain || "high-tech knowledge work";

  return [
    {
      title: buildGoal,
      fit: "High fit",
      fitColor: "text-emerald-400",
      fitBg: "bg-emerald-500/10 border-emerald-500/20",
      horizon: "7-day sprint",
      signal: `Strong match for your ${currentRole} background and stated build ambition in ${domain}.`,
      progress: onboardingComplete ? 84 : 78,
      gradient: "from-emerald-500/20 via-transparent to-transparent",
    },
    {
      title: `Explore ${topFrontier} as your next frontier`,
      fit: "Strong adjacent",
      fitColor: "text-cyan-400",
      fitBg: "bg-cyan-500/10 border-cyan-500/20",
      horizon: "14-day exploration",
      signal: `This extends your current role toward ${topFrontier} without forcing a full identity jump.`,
      progress: 61,
      gradient: "from-cyan-500/20 via-transparent to-transparent",
    },
    {
      title: user.skills
        ? `Package ${user.skills.split(",")[0].trim()} into a lightweight offer`
        : "Package your expertise into a lightweight studio offer",
      fit: "Medium-high fit",
      fitColor: "text-violet-400",
      fitBg: "bg-violet-500/10 border-violet-500/20",
      horizon: "30-day validation",
      signal: user.skills
        ? `Your existing strengths in ${user.skills} can become a differentiated service or product wedge.`
        : "There is a viable advisory or productized-service path if you want revenue before software scale.",
      progress: 36,
      gradient: "from-violet-500/20 via-transparent to-transparent",
    },
  ];
}

function buildIdeasFromUser(user: User): Idea[] {
  const opportunities = buildOpportunities(user);
  const role = user.role || "Product builder";
  const frontier = user.frontier || "AI systems";
  const buildGoal = user.build || getActiveSprintName(user);

  const seededIdeas: Idea[] = opportunities.slice(0, 3).map((opportunity, index) => {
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

function inferArtifactTypeFromSprint(sprint: Sprint): ArtifactType {
  const output = sprint.output.toLowerCase();
  if (output.includes("memo")) return "memo";
  if (output.includes("brief")) return "brief";
  if (output.includes("prototype")) return "prd";
  if (output.includes("report")) return "deck";
  return "narrative";
}

function buildArtifactsFromSprints(sprints: Sprint[]): Artifact[] {
  const now = new Date().toISOString();

  return sprints.slice(0, 3).map((sprint, index) => {
    const type = inferArtifactTypeFromSprint(sprint);
    const title = `${sprint.name} artifact`;
    return {
      id: index + 1,
      title,
      type,
      status: sprint.status === "completed" ? "final" : "draft",
      summary: `Starter artifact linked to ${sprint.name}.`,
      content: createArtifactScaffold(type, title, sprint.description),
      linkedSprintId: sprint.id,
      linkedFrontierNodeId: null,
      version: 1,
      source: "seeded",
      createdAt: now,
      updatedAt: now,
    };
  });
}

function mergeSeededArtifacts(previousArtifacts: Artifact[], nextArtifacts: Artifact[]) {
  const previousSeededArtifacts = new Map(
    previousArtifacts.filter((artifact) => artifact.source === "seeded").map((artifact) => [artifact.id, artifact]),
  );
  const customArtifacts = previousArtifacts.filter((artifact) => artifact.source === "custom");

  const mergedSeededArtifacts = nextArtifacts.map((artifact) => {
    const previous = previousSeededArtifacts.get(artifact.id);
    if (!previous) return artifact;

    return {
      ...artifact,
      status: previous.status,
      summary: previous.summary,
      content: previous.content,
      version: previous.version,
      updatedAt: previous.updatedAt,
      createdAt: previous.createdAt,
    };
  });

  return [...customArtifacts, ...mergedSeededArtifacts];
}

function buildReviewTargetLabel(input: { linkedSprintId?: number | null; linkedFrontierNodeId?: string | null }, sprints: Sprint[]) {
  if (input.linkedFrontierNodeId) return `frontier path ${input.linkedFrontierNodeId}`;
  const sprint = sprints.find((item) => item.id === input.linkedSprintId);
  return sprint ? `sprint "${sprint.name}"` : "the selected path";
}

function toSafeUser(user: User): SafeUser {
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // GET /api/user - get current user profile
  app.get("/api/user", async (req, res) => {
    try {
      const user = await getCurrentUser();
      res.json(toSafeUser(user));
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  app.patch("/api/user", async (req, res) => {
    try {
      const parsed = updateUserProfileSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid user update", details: parsed.error.flatten() });
      }

      const user = await getCurrentUser();
      const nextOnboardingComplete =
        parsed.data.onboarding_complete === undefined
          ? undefined
          : parsed.data.onboarding_complete === true || parsed.data.onboarding_complete === "true";
      const updated = await storage.updateUserProfile(user.id, {
        ...parsed.data,
        constraints: normalizeConstraints(parsed.data.constraints) ?? null,
        onboarding_complete: nextOnboardingComplete,
      });

      if (!updated) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.json(toSafeUser(updated));
    } catch (error) {
      return res.status(500).json({ error: "Failed to update user" });
    }
  });

  app.get("/api/identity", async (_req, res) => {
    try {
      const user = await getCurrentUser();
      const profile = getIdentityProfile(user);
      return res.json({
        profile,
        summary: buildIdentitySummary({
          role: user.role,
          domain: user.domain,
          frontier: user.frontier,
          build: user.build,
          self_desc: user.self_desc,
          profile,
        }),
      });
    } catch (error) {
      return res.status(500).json({ error: "Failed to get identity profile" });
    }
  });

  app.patch("/api/identity", async (req, res) => {
    try {
      const parsed = updateIdentityProfileSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid identity update", details: parsed.error.flatten() });
      }

      const user = await getCurrentUser();
      const profile = {
        ...getIdentityProfile(user),
        ...parsed.data,
      };

      const updated = await storage.updateUserProfile(user.id, {
        identity_profile: profile,
        ...syncLegacyUserFields(user, profile),
      });

      if (!updated) {
        return res.status(404).json({ error: "User not found" });
      }

      const nextProfile = getIdentityProfile(updated);
      return res.json({
        profile: nextProfile,
        summary: buildIdentitySummary({
          role: updated.role,
          domain: updated.domain,
          frontier: updated.frontier,
          build: updated.build,
          self_desc: updated.self_desc,
          profile: nextProfile,
        }),
      });
    } catch (error) {
      return res.status(500).json({ error: "Failed to update identity profile" });
    }
  });

  // POST /api/user/onboarding - save onboarding data
  app.post("/api/user/onboarding", async (req, res) => {
    try {
      const parsed = onboardingSchema.safeParse(req.body?.data ?? req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid onboarding data", details: parsed.error.flatten() });
      }

      const user = await getCurrentUser();
      const nextIdentityProfile = getIdentityProfile(user);
      nextIdentityProfile.skills = splitTextList(parsed.data.skills);
      nextIdentityProfile.projects = splitTextList(parsed.data.past_projects);
      nextIdentityProfile.ambitionAreas = splitTextList(
        [parsed.data.become, parsed.data.frontier].filter(Boolean).join("\n"),
      );
      nextIdentityProfile.proofAssets = splitTextList(parsed.data.portfolio);

      const profileUpdate: Partial<User> = {
        ...normalizeOnboardingData(parsed.data),
        identity_profile: nextIdentityProfile,
        onboarding_complete: true,
      };

      const updated = await storage.updateUserProfile(user.id, profileUpdate);
      if (!updated) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.json(toSafeUser(updated));
    } catch (error) {
      res.status(500).json({ error: "Failed to save onboarding data" });
    }
  });

  // POST /api/user/onboarding/reset - clear onboarding data
  app.post("/api/user/onboarding/reset", async (req, res) => {
    try {
      const user = await getCurrentUser();
      const updated = await storage.updateUserProfile(user.id, {
        role: null,
        years: null,
        domain: null,
        self_desc: null,
        become: null,
        build: null,
        frontier: null,
        portfolio: null,
        past_projects: null,
        skills: null,
        identity_profile: createEmptyIdentityProfile(),
        constraints: null,
        onboarding_complete: false,
      });

      if (!updated) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.json(toSafeUser(updated));
    } catch (error) {
      res.status(500).json({ error: "Failed to reset onboarding data" });
    }
  });

  app.get("/api/ideas", async (_req, res) => {
    try {
      const user = await getCurrentUser();
      const existingIdeas = await storage.getIdeas(user.username);
      const ideas = mergeSeededIdeas(existingIdeas, buildIdeasFromUser(user));
      await storage.saveIdeas(user.username, ideas);
      return res.json(ideas);
    } catch (error) {
      return res.status(500).json({ error: "Failed to load ideas" });
    }
  });

  app.get("/api/projects", async (_req, res) => {
    try {
      const user = await getCurrentUser();
      const existingSprints = await storage.getSprints(user.username);
      const sprints = mergePersistedSprints(existingSprints, buildSprintPlan(user));
      await storage.saveSprints(user.username, sprints);
      return res.json(sprints);
    } catch (error) {
      return res.status(500).json({ error: "Failed to load projects" });
    }
  });

  app.get("/api/artifacts", async (_req, res) => {
    try {
      const user = await getCurrentUser();
      const sprints = mergePersistedSprints(await storage.getSprints(user.username), buildSprintPlan(user));
      await storage.saveSprints(user.username, sprints);
      const existingArtifacts = await storage.getArtifacts(user.username);
      const artifacts = mergeSeededArtifacts(existingArtifacts, buildArtifactsFromSprints(sprints));
      await storage.saveArtifacts(user.username, artifacts);
      return res.json(artifacts);
    } catch (error) {
      return res.status(500).json({ error: "Failed to load artifacts" });
    }
  });

  app.post("/api/artifacts", async (req, res) => {
    try {
      const parsed = createArtifactSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid artifact payload", details: parsed.error.flatten() });
      }

      const artifact = await storage.createArtifact(CURRENT_USERNAME, {
        ...parsed.data,
        content: createArtifactScaffold(parsed.data.type, parsed.data.title, parsed.data.summary),
        summary: parsed.data.summary ?? `Starter ${parsed.data.type.replace("_", " ")} for ${parsed.data.title}`,
      });
      return res.status(201).json(artifact);
    } catch (error) {
      return res.status(500).json({ error: "Failed to create artifact" });
    }
  });

  app.get("/api/artifacts/:artifactId", async (req, res) => {
    try {
      const artifactId = Number(req.params.artifactId);
      if (!Number.isFinite(artifactId)) {
        return res.status(400).json({ error: "Invalid artifact id" });
      }

      const user = await getCurrentUser();
      const artifact = await storage.getArtifact(user.username, artifactId);
      if (!artifact) {
        return res.status(404).json({ error: "Artifact not found" });
      }

      return res.json(artifact);
    } catch (error) {
      return res.status(500).json({ error: "Failed to load artifact" });
    }
  });

  app.patch("/api/artifacts/:artifactId", async (req, res) => {
    try {
      const artifactId = Number(req.params.artifactId);
      if (!Number.isFinite(artifactId)) {
        return res.status(400).json({ error: "Invalid artifact id" });
      }

      const parsed = updateArtifactSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid artifact update", details: parsed.error.flatten() });
      }

      const user = await getCurrentUser();
      const current = await storage.getArtifact(user.username, artifactId);
      if (!current) {
        return res.status(404).json({ error: "Artifact not found" });
      }

      const updated = await storage.updateArtifact(user.username, artifactId, {
        ...parsed.data,
        version: current.version + (parsed.data.content || parsed.data.status || parsed.data.type ? 1 : 0),
      });
      return res.json(updated);
    } catch (error) {
      return res.status(500).json({ error: "Failed to update artifact" });
    }
  });

  app.post("/api/artifacts/:artifactId/generate", async (req, res) => {
    try {
      const artifactId = Number(req.params.artifactId);
      if (!Number.isFinite(artifactId)) {
        return res.status(400).json({ error: "Invalid artifact id" });
      }

      const user = await getCurrentUser();
      const current = await storage.getArtifact(user.username, artifactId);
      if (!current) {
        return res.status(404).json({ error: "Artifact not found" });
      }

      const next = await storage.updateArtifact(user.username, artifactId, {
        content: createArtifactScaffold(current.type, current.title, current.summary),
        status: "draft",
        version: current.version + 1,
      });
      return res.json(next);
    } catch (error) {
      return res.status(500).json({ error: "Failed to generate artifact" });
    }
  });

  app.post("/api/artifacts/:artifactId/publish", async (req, res) => {
    try {
      const artifactId = Number(req.params.artifactId);
      if (!Number.isFinite(artifactId)) {
        return res.status(400).json({ error: "Invalid artifact id" });
      }

      const user = await getCurrentUser();
      const current = await storage.getArtifact(user.username, artifactId);
      if (!current) {
        return res.status(404).json({ error: "Artifact not found" });
      }

      const published = await storage.updateArtifact(user.username, artifactId, {
        status: "published",
        version: current.version + 1,
      });
      return res.json(published);
    } catch (error) {
      return res.status(500).json({ error: "Failed to publish artifact" });
    }
  });

  app.get("/api/reviews", async (_req, res) => {
    try {
      const user = await getCurrentUser();
      const reviews = await storage.getReviews(user.username);
      return res.json(reviews);
    } catch (error) {
      return res.status(500).json({ error: "Failed to load reviews" });
    }
  });

  app.post("/api/reviews", async (req, res) => {
    try {
      const parsed = createReviewSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid review payload", details: parsed.error.flatten() });
      }

      const user = await getCurrentUser();
      const sprints = mergePersistedSprints(await storage.getSprints(user.username), buildSprintPlan(user));
      await storage.saveSprints(user.username, sprints);
      const targetLabel = buildReviewTargetLabel(parsed.data, sprints);
      const review = await storage.createReview(user.username, {
        ...parsed.data,
        recommendationEffect: summarizeReviewEffect(parsed.data.outcome, parsed.data.confidenceDelta, targetLabel),
      });

      return res.status(201).json(review);
    } catch (error) {
      return res.status(500).json({ error: "Failed to create review" });
    }
  });

  app.post("/api/projects/autopilot", async (req, res) => {
    try {
      const parsed = createAutopilotSprintSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid autopilot request", details: parsed.error.flatten() });
      }

      const user = await getCurrentUser();
      const existingSprints = await storage.getSprints(user.username);
      const seededSprints = mergePersistedSprints(existingSprints, buildSprintPlan(user));
      const nextSprint = await createAutopilotSprint(user, parsed.data);
      const updatedSprints = [nextSprint, ...seededSprints.map((sprint) =>
        sprint.status === "active" ? { ...sprint, status: "upcoming" as const } : sprint,
      )];
      await storage.saveSprints(user.username, updatedSprints);
      return res.status(201).json(nextSprint);
    } catch (error) {
      return res.status(500).json({ error: "Failed to create autopilot sprint" });
    }
  });

  app.patch("/api/projects/:sprintId/tasks/:taskId", async (req, res) => {
    try {
      const sprintId = Number(req.params.sprintId);
      const taskId = Number(req.params.taskId);
      if (!Number.isFinite(sprintId) || !Number.isFinite(taskId)) {
        return res.status(400).json({ error: "Invalid sprint or task id" });
      }

      const parsed = updateTaskSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid task update", details: parsed.error.flatten() });
      }

      const user = await getCurrentUser();
      const existingSprints = await storage.getSprints(user.username);
      if (!existingSprints.some((sprint) => sprint.id === sprintId)) {
        const mergedSprints = mergePersistedSprints(existingSprints, buildSprintPlan(user));
        await storage.saveSprints(user.username, mergedSprints);
      }

      const updatedSprint = await storage.updateTaskStatus(user.username, sprintId, taskId, parsed.data.status);
      if (!updatedSprint) {
        return res.status(404).json({ error: "Sprint or task not found" });
      }

      const currentSprints = await storage.getSprints(user.username);
      const refreshedSprints = currentSprints.map((sprint) =>
        sprint.id === sprintId
          ? {
              ...sprint,
              progress: getSprintProgress(sprint.tasks),
            }
          : sprint,
      );
      await storage.saveSprints(user.username, refreshedSprints);

      return res.json(refreshedSprints.find((sprint) => sprint.id === sprintId));
    } catch (error) {
      return res.status(500).json({ error: "Failed to update task" });
    }
  });

  app.post("/api/ideas", async (req, res) => {
    try {
      const parsed = createIdeaSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid idea payload", details: parsed.error.flatten() });
      }

      const user = await getCurrentUser();
      const idea = await storage.createIdea(user.username, parsed.data);
      return res.status(201).json(idea);
    } catch (error) {
      return res.status(500).json({ error: "Failed to create idea" });
    }
  });

  app.patch("/api/ideas/:ideaId", async (req, res) => {
    try {
      const ideaId = Number(req.params.ideaId);
      if (!Number.isFinite(ideaId)) {
        return res.status(400).json({ error: "Invalid idea id" });
      }

      const parsed = updateIdeaSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid idea update", details: parsed.error.flatten() });
      }

      const user = await getCurrentUser();
      const existingIdeas = await storage.getIdeas(user.username);
      if (!existingIdeas.some((idea) => idea.id === ideaId)) {
        const mergedIdeas = mergeSeededIdeas(existingIdeas, buildIdeasFromUser(user));
        await storage.saveIdeas(user.username, mergedIdeas);
      }

      const updatedIdea = await storage.updateIdea(user.username, ideaId, parsed.data);
      if (!updatedIdea) {
        return res.status(404).json({ error: "Idea not found" });
      }

      return res.json(updatedIdea);
    } catch (error) {
      return res.status(500).json({ error: "Failed to update idea" });
    }
  });

  // GET /api/dashboard - get dashboard data with computed metrics
  app.get("/api/dashboard", async (req, res) => {
    try {
      const user = await getCurrentUser();

      // Compute frontier score based on onboarding completeness
      const SCORE_BASE = 50;
      const SCORE_BUILD_AND_FRONTIER = 18; // strong signal: knows what to build and where to go
      const SCORE_SKILLS = 15;             // has articulated transferable skills
      const SCORE_PORTFOLIO = 17;          // has proof points to show
      let frontierScore = SCORE_BASE;
      if (user.build && user.frontier) frontierScore = Math.min(100, frontierScore + SCORE_BUILD_AND_FRONTIER);
      if (user.skills) frontierScore = Math.min(100, frontierScore + SCORE_SKILLS);
      if (user.portfolio) frontierScore = Math.min(100, frontierScore + SCORE_PORTFOLIO);

      // Build opportunity list based on user interests
      const opportunities = buildOpportunities(user);
      const existingSprints = await storage.getSprints(user.username);
      const sprints = mergePersistedSprints(existingSprints, buildSprintPlan(user));
      await storage.saveSprints(user.username, sprints);
      const artifacts = mergeSeededArtifacts(await storage.getArtifacts(user.username), buildArtifactsFromSprints(sprints));
      await storage.saveArtifacts(user.username, artifacts);
      const reviews = await storage.getReviews(user.username);

      res.json({
        user: toSafeUser(user),
        frontierScore,
        currentRole: user.role || "Product builder",
        activeSprintName: getActiveSprintName(user),
        opportunities,
        sprints,
        agentTeam: buildAgentTeam(user),
        agentTeamReady: true,
        onboardingComplete: isOnboardingComplete(user),
        nextAction: getNextAction(user),
        profileSummary: buildIdentitySummary({
          role: user.role,
          domain: user.domain,
          frontier: user.frontier,
          build: user.build,
          self_desc: user.self_desc,
          profile: getIdentityProfile(user),
        }).narrative,
        recentArtifacts: artifacts.slice(0, 3),
        recentReviews: reviews.slice(0, 3),
        ...buildProfileSignals(user),
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get dashboard data" });
    }
  });

  return httpServer;
}
