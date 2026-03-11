import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import type { User } from "@shared/schema";

type OnboardingConstraints = {
  hours?: string | null;
  risk?: string | null;
  working_mode?: string | null;
  no_ai?: string | null;
};

type SprintTaskStatus = "done" | "active" | "pending" | "blocked";

type SprintTask = {
  id: number;
  label: string;
  status: SprintTaskStatus;
  owner: string;
};

type SprintPlan = {
  id: number;
  name: string;
  description: string;
  status: "active" | "upcoming" | "completed";
  progress: number;
  daysLeft: number;
  output: string;
  gradient: string;
  glow: string;
  tasks: SprintTask[];
};

type AgentStatus = {
  id: "chief" | "identity" | "strategy" | "execution" | "scout" | "output";
  name: string;
  status: string;
  focus: string;
  readiness: number;
};

type SafeUser = Omit<User, "password">;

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

function getActiveSprintName(user: User) {
  if (user.build) return "7-day launch sprint";
  if (user.frontier) return `Explore ${user.frontier}`;
  return "7-day MVP";
}

function getNextAction(user: User) {
  if (user.onboarding_complete !== "true") {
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
  const onboardingComplete = user.onboarding_complete === "true";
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
      name: user.onboarding_complete === "true" ? getActiveSprintName(user) : "7-Day AI Copilot MVP",
      description:
        user.onboarding_complete === "true"
          ? `Translate "${buildGoal}" into a tight one-week sprint that fits ${hoursLabel} and favors ${workingMode}.`
          : "Scope and ship the first version of the AI workflow copilot. Focus: problem statement, landing page, and clickable prototype.",
      status: "active",
      progress: user.onboarding_complete === "true" ? 34 : 62,
      daysLeft: 7,
      output: user.onboarding_complete === "true" ? "Sprint brief + first shippable asset" : "Landing page + prototype",
      gradient: "from-violet-600 via-fuchsia-500 to-cyan-500",
      glow: "rgba(139,92,246,0.25)",
      tasks: user.onboarding_complete === "true"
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
      name: user.onboarding_complete === "true" ? `Explore ${frontier}` : "Role Expansion Research",
      description:
        user.onboarding_complete === "true"
          ? `Run a lightweight exploration sprint to test whether ${frontier} is the right adjacent path from ${role}.`
          : "Explore 3 adjacent role hypotheses: AI Builder, Operator-Founder, and Advisor. Validate fit through interviews and output.",
      status: "upcoming",
      progress: 0,
      daysLeft: 14,
      output: user.onboarding_complete === "true" ? "Frontier experiment memo" : "Role hypothesis report",
      gradient: "from-cyan-500 to-sky-600",
      glow: "rgba(34,211,238,0.2)",
      tasks: user.onboarding_complete === "true"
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
      name: user.onboarding_complete === "true" ? `Package ${primarySkill}` : "Workshop Offer Validation",
      description:
        user.onboarding_complete === "true"
          ? `Turn ${primarySkill} into a lightweight offer or repeatable artifact that compounds your main build.`
          : "Test demand for a 2-hour 'AI Work System Design' workshop. Goal: 3 paid signups or strong qualitative validation.",
      status: "upcoming",
      progress: 0,
      daysLeft: 30,
      output: user.onboarding_complete === "true" ? "Offer draft + validation target" : "3 paid signups or pivot",
      gradient: "from-amber-400 to-orange-500",
      glow: "rgba(251,191,36,0.2)",
      tasks: user.onboarding_complete === "true"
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

function buildOpportunities(user: User) {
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
      progress: user.onboarding_complete === "true" ? 84 : 78,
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
      const user = await storage.getOrCreateUser("demo");
      res.json(toSafeUser(user));
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // POST /api/user/onboarding - save onboarding data
  app.post("/api/user/onboarding", async (req, res) => {
    try {
      const user = await storage.getOrCreateUser("demo");
      const { data } = req.body;

      const profileUpdate: Partial<User> = {
        ...normalizeOnboardingData(data),
        onboarding_complete: "true",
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
      const user = await storage.getOrCreateUser("demo");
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
        constraints: null,
        onboarding_complete: "false",
      });

      if (!updated) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.json(toSafeUser(updated));
    } catch (error) {
      res.status(500).json({ error: "Failed to reset onboarding data" });
    }
  });

  // GET /api/dashboard - get dashboard data with computed metrics
  app.get("/api/dashboard", async (req, res) => {
    try {
      const user = await storage.getOrCreateUser("demo");

      // Compute frontier score based on onboarding data
      let frontierScore = 50;
      if (user.build && user.frontier) frontierScore = Math.min(100, frontierScore + 18);
      if (user.skills) frontierScore = Math.min(100, frontierScore + 15);
      if (user.portfolio) frontierScore = Math.min(100, frontierScore + 17);

      // Build opportunity list based on user interests
      const opportunities = buildOpportunities(user);

      res.json({
        user: toSafeUser(user),
        frontierScore,
        currentRole: user.role || "Product builder",
        activeSprintName: getActiveSprintName(user),
        opportunities,
        sprints: buildSprintPlan(user),
        agentTeam: buildAgentTeam(user),
        agentTeamReady: true,
        onboardingComplete: user.onboarding_complete === "true",
        nextAction: getNextAction(user),
        profileSummary: user.self_desc || "Your AI team is ready to turn your role into adjacent opportunities.",
        ...buildProfileSignals(user),
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get dashboard data" });
    }
  });

  return httpServer;
}
