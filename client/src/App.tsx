import { useEffect, useState } from "react";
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
import { useUser } from "@/hooks/use-user";

type Page = "home" | "frontier" | "onboarding" | "agents" | "ideas" | "projects";

function InitialLoadingState() {
  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#020510] px-6 text-white"
      style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif" }}
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-cyan-500/15 blur-[120px]" />
      </div>
      <div className="relative w-full max-w-md rounded-[28px] border border-white/[0.08] bg-white/[0.03] p-7 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-400 p-[1.5px]">
            <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-black/80">
              <div className="h-3.5 w-3.5 rounded-full bg-white/90" />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Repetive People</p>
            <p className="text-xs text-slate-500">Loading your command system</p>
          </div>
        </div>
        <div className="mt-6 space-y-3">
          <div className="h-3 w-24 rounded-full bg-white/[0.08]" />
          <div className="h-10 rounded-2xl bg-white/[0.06]" />
          <div className="h-10 rounded-2xl bg-white/[0.04]" />
          <div className="h-10 rounded-2xl bg-white/[0.05]" />
        </div>
      </div>
    </div>
  );
}

function AppShell() {
  const [page, setPage] = useState<Page>("home");
  const { user, isLoading } = useUser();
  const onboardingComplete = user?.onboarding_complete === "true";

  useEffect(() => {
    if (!isLoading && !onboardingComplete && page !== "onboarding") {
      setPage("onboarding");
    }
  }, [isLoading, onboardingComplete, page]);

  if (isLoading) {
    return <InitialLoadingState />;
  }

  return (
    <Layout page={page} setPage={setPage}>
      {page === "home" && <HomePage onNavigate={setPage} />}
      {page === "frontier" && <FrontierPage onNavigate={setPage} />}
      {page === "agents" && <AgentsPage onNavigate={setPage} />}
      {page === "ideas" && <IdeasPage />}
      {page === "projects" && <ProjectsPage onNavigate={setPage} />}
      {page === "onboarding" && <OnboardingPage onNavigate={setPage} />}
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AppShell />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
