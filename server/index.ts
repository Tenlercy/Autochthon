import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";

const app = express();
const httpServer = createServer(app);

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

function sanitizeApiLogBody(path: string, body: unknown) {
  if (!body || typeof body !== "object") {
    return body;
  }

  if (path === "/api/user") {
    return { redacted: true, resource: "user" };
  }

  if (path === "/api/identity") {
    return { redacted: true, resource: "identity" };
  }

  if (path === "/api/user/onboarding") {
    return { redacted: true, resource: "onboarding-update" };
  }

  if (path === "/api/user/onboarding/reset") {
    return { redacted: true, resource: "onboarding-reset" };
  }

  if (path === "/api/dashboard") {
    const dashboard = body as Record<string, unknown>;

    return {
      redacted: true,
      resource: "dashboard",
      currentRole: dashboard.currentRole,
      frontierScore: dashboard.frontierScore,
      onboardingComplete: dashboard.onboardingComplete,
      opportunities: Array.isArray(dashboard.opportunities) ? dashboard.opportunities.length : undefined,
      sprints: Array.isArray(dashboard.sprints) ? dashboard.sprints.length : undefined,
      agentTeam: Array.isArray(dashboard.agentTeam) ? dashboard.agentTeam.length : undefined,
    };
  }

  if (path === "/api/ideas") {
    return {
      redacted: true,
      resource: "ideas",
      count: Array.isArray(body) ? body.length : undefined,
    };
  }

  if (path === "/api/projects") {
    return {
      redacted: true,
      resource: "projects",
      count: Array.isArray(body) ? body.length : undefined,
    };
  }

  if (path === "/api/artifacts") {
    return {
      redacted: true,
      resource: "artifacts",
      count: Array.isArray(body) ? body.length : undefined,
    };
  }

  if (path === "/api/reviews") {
    return {
      redacted: true,
      resource: "reviews",
      count: Array.isArray(body) ? body.length : undefined,
    };
  }

  return body;
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(sanitizeApiLogBody(path, capturedJsonResponse))}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    console.error("Internal Server Error:", err);

    if (res.headersSent) {
      return next(err);
    }

    return res.status(status).json({ message });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
      reusePort: true,
    },
    () => {
      log(`serving on port ${port}`);
    },
  );
})();
