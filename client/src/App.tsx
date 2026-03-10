import { useState } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/layout";
import HomePage from "@/pages/home";
import FrontierPage from "@/pages/frontier";
import AgentsPage from "@/pages/agents";
import IdeasPage from "@/pages/ideas";
import ProjectsPage from "@/pages/projects";
import OnboardingPage from "@/pages/onboarding";

type Page = "home" | "frontier" | "onboarding" | "agents" | "ideas" | "projects";

function App() {
  const [page, setPage] = useState<Page>("home");

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Layout page={page} setPage={setPage}>
          {page === "home" && <HomePage />}
          {page === "frontier" && <FrontierPage />}
          {page === "agents" && <AgentsPage />}
          {page === "ideas" && <IdeasPage />}
          {page === "projects" && <ProjectsPage />}
          {page === "onboarding" && <OnboardingPage />}
        </Layout>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
