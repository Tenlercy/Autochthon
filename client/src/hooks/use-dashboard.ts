import { useQuery } from "@tanstack/react-query";
import type { Artifact } from "@shared/artifacts";
import type { Review } from "@shared/reviews";

export interface DashboardOpportunity {
  title: string;
  fit: string;
  fitColor: string;
  fitBg: string;
  horizon: string;
  signal: string;
  progress: number;
  gradient: string;
}

export interface DashboardTask {
  id: number;
  label: string;
  status: "done" | "active" | "pending" | "blocked";
  owner: string;
}

export interface DashboardSprint {
  id: number;
  name: string;
  description: string;
  status: "active" | "upcoming" | "completed";
  progress: number;
  daysLeft: number;
  output: string;
  gradient: string;
  glow: string;
  tasks: DashboardTask[];
}

export interface DashboardAgent {
  id: "chief" | "identity" | "strategy" | "execution" | "scout" | "output";
  name: string;
  status: string;
  focus: string;
  readiness: number;
}

export interface DashboardData {
  currentRole: string;
  frontierScore: number;
  activeSprintName: string;
  opportunities: DashboardOpportunity[];
  sprints: DashboardSprint[];
  agentTeam: DashboardAgent[];
  agentTeamReady: boolean;
  onboardingComplete: boolean;
  nextAction: string;
  profileSummary: string;
  primarySkill: string;
  hoursLabel: string;
  riskLabel: string;
  operatingMode: string;
  recentArtifacts: Artifact[];
  recentReviews: Review[];
}

export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const res = await fetch("/api/dashboard");
      if (!res.ok) throw new Error("Failed to load dashboard");
      return res.json() as Promise<DashboardData>;
    },
    staleTime: 2 * 60 * 1000,
  });
}
