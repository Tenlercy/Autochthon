import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // GET /api/user - get current user profile
  app.get("/api/user", async (req, res) => {
    try {
      const user = await storage.getOrCreateUser("demo");
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // POST /api/user/onboarding - save onboarding data
  app.post("/api/user/onboarding", async (req, res) => {
    try {
      const user = await storage.getOrCreateUser("demo");
      const { step, data } = req.body;

      // Merge onboarding data into user profile
      const profileUpdate: any = {};
      Object.assign(profileUpdate, data);
      profileUpdate.onboarding_complete = "true";

      const updated = await storage.updateUserProfile(user.id, profileUpdate);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to save onboarding data" });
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
      const opportunities = [
        {
          title: "Launch an AI workflow copilot MVP",
          fit: "High fit",
          fitColor: "text-emerald-400",
          fitBg: "bg-emerald-500/10 border-emerald-500/20",
          horizon: "7-day sprint",
          signal: "Aligned with your builder ambition and AI systems interest",
          progress: 78,
          gradient: "from-emerald-500/20 via-transparent to-transparent",
        },
        {
          title: 'Explore "PM to AI builder" role expansion',
          fit: "Strong adjacent",
          fitColor: "text-cyan-400",
          fitBg: "bg-cyan-500/10 border-cyan-500/20",
          horizon: "14-day exploration",
          signal: "High overlap with your product sense and founder-style ambition",
          progress: 55,
          gradient: "from-cyan-500/20 via-transparent to-transparent",
        },
        {
          title: "Package expertise into a lightweight studio offer",
          fit: "Medium-high fit",
          fitColor: "text-violet-400",
          fitBg: "bg-violet-500/10 border-violet-500/20",
          horizon: "30-day validation",
          signal: "Clear potential for advisory and systems design positioning",
          progress: 32,
          gradient: "from-violet-500/20 via-transparent to-transparent",
        },
      ];

      res.json({
        user,
        frontierScore,
        currentRole: user.role || "Product builder",
        activeSprintName: "7-day MVP",
        opportunities,
        agentTeamReady: true,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get dashboard data" });
    }
  });

  return httpServer;
}
