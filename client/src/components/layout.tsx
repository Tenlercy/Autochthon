import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, Compass, Sparkles, Users, Lightbulb, Rocket, ChevronRight,
  Zap, Activity, Menu, X, FileText, ClipboardCheck, Moon, Sun
} from "lucide-react";
import { useTheme } from "next-themes";
import { useDashboard } from "@/hooks/use-dashboard";
import { isOnboardingComplete, useUser } from "@/hooks/use-user";

type Page = "home" | "frontier" | "identity" | "onboarding" | "agents" | "ideas" | "projects" | "artifacts" | "reviews";

interface LayoutProps {
  page: Page;
  setPage: (page: Page) => void;
  children: React.ReactNode;
}

const navItems = [
  { key: "home" as Page, label: "Command Center", icon: Home, color: "text-violet-400" },
  { key: "identity" as Page, label: "Identity", icon: Sparkles, color: "text-cyan-300" },
  { key: "frontier" as Page, label: "Frontier Map", icon: Compass, color: "text-cyan-400" },
  { key: "agents" as Page, label: "My Agent Team", icon: Users, color: "text-fuchsia-400" },
  { key: "ideas" as Page, label: "Ideas", icon: Lightbulb, color: "text-amber-400" },
  { key: "projects" as Page, label: "Projects", icon: Rocket, color: "text-emerald-400" },
  { key: "artifacts" as Page, label: "Artifacts", icon: FileText, color: "text-sky-400" },
  { key: "reviews" as Page, label: "Reviews", icon: ClipboardCheck, color: "text-rose-300" },
  { key: "onboarding" as Page, label: "Onboarding", icon: Sparkles, color: "text-rose-400" },
];

function ParticleField() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute h-0.5 w-0.5 rounded-full bg-white/30"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, 1.5, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 5,
          }}
        />
      ))}
    </div>
  );
}

export default function Layout({ page, setPage, children }: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { data: dashboard } = useDashboard();
  const { user } = useUser();
  const { resolvedTheme, setTheme } = useTheme();

  const onboardingComplete = isOnboardingComplete(user);
  const opportunityCount = Array.isArray(dashboard?.opportunities) ? dashboard.opportunities.length : 3;
  const sprintCount = Array.isArray(dashboard?.sprints)
    ? dashboard.sprints.filter((sprint) => sprint.status === "active").length
    : 0;
  const healthWidth = onboardingComplete ? "84%" : "46%";
  const healthLabel = onboardingComplete ? "Calibrated" : "Needs setup";
  const healthTone = onboardingComplete
    ? "bg-emerald-500/15 text-emerald-400"
    : "bg-amber-500/15 text-amber-300";
  const healthDot = onboardingComplete ? "bg-emerald-400" : "bg-amber-300";
  const sprintLabel = `${sprintCount} ${sprintCount === 1 ? "sprint" : "sprints"}`;

  useEffect(() => {
    setMobileOpen(false);
  }, [page]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = !mounted || resolvedTheme !== "light";

  return (
    <div className="app-theme-frame relative flex min-h-screen overflow-hidden bg-[#020510] text-white" style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif" }}>
      {/* Ambient background glow */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute top-1/2 -right-32 h-80 w-80 rounded-full bg-cyan-500/15 blur-[120px]" />
        <div className="absolute -bottom-20 left-1/3 h-72 w-72 rounded-full bg-fuchsia-600/10 blur-[100px]" />
        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-black/50 backdrop-blur-xl lg:hidden"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 transform border-r border-white/[0.06] bg-black/40 backdrop-blur-2xl transition-transform duration-300 lg:relative lg:translate-x-0 lg:flex lg:flex-col ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ flexShrink: 0 }}
      >
        <ParticleField />

        {/* Logo */}
        <div className="relative px-6 pt-7 pb-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="h-9 w-9 rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-400 p-[1.5px] shadow-lg shadow-violet-500/30">
                  <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-black/80">
                    <Zap className="h-4 w-4 text-white" />
                  </div>
                </div>
                <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-400 opacity-30 blur-md" />
              </div>
              <div>
                <h1 className="text-[15px] font-semibold tracking-tight text-white">Autochthon V1.0</h1>
                <p className="text-[11px] text-slate-500">Potential amplifier</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              data-testid="button-theme-toggle"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
          <div className="mt-5 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 px-3 pb-4">
          <p className="mb-3 px-3 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-600">Navigation</p>
          {navItems.map(({ key, label, icon: Icon, color }) => {
            const active = page === key;
            const needsSetup = key === "onboarding" && !onboardingComplete;
            const locked = !onboardingComplete && key !== "onboarding";
            return (
              <button
                key={key}
                onClick={() => setPage(locked ? "onboarding" : key)}
                data-testid={`nav-${key}`}
                className={`group relative flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition-all duration-200 ${
                  active
                    ? "bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_0_1px_rgba(255,255,255,0.06)]"
                    : "text-slate-500 hover:bg-white/[0.04] hover:text-slate-200"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 rounded-2xl bg-gradient-to-r from-violet-600/15 via-fuchsia-500/10 to-cyan-400/10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <span className={`relative ${active ? color : "text-slate-600 group-hover:text-slate-400"}`}>
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="relative text-[13px] font-medium">{label}</span>
                {locked && !active && (
                  <span className="relative ml-auto rounded-full border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                    Locked
                  </span>
                )}
                {needsSetup && !active && (
                  <span className="relative ml-auto rounded-full border border-amber-400/30 bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                    Setup
                  </span>
                )}
                {active && (
                  <ChevronRight className={`relative ml-auto h-3.5 w-3.5 ${color}`} />
                )}
              </button>
            );
          })}
        </nav>

        {/* System state */}
        <div className="p-3">
          <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-600">System state</p>
              <Activity className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[13px] text-slate-300">Org mode</span>
              <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${healthTone}`}>
                <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${healthDot}`} />
                {healthLabel}
              </span>
            </div>
            <div className="mt-3 h-1.5 rounded-full bg-white/5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: healthWidth }}
                transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
              />
            </div>
            <p className="mt-2.5 text-[11px] leading-5 text-slate-600">
              {opportunityCount} opportunities · {sprintLabel} · 6 agents
            </p>
            {!onboardingComplete && (
              <button
                data-testid="button-resume-onboarding"
                onClick={() => setPage("onboarding")}
                className="mt-3 w-full rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-[12px] font-medium text-violet-200 transition hover:bg-violet-500/15"
              >
                Resume onboarding
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="relative z-10 flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="mx-auto max-w-[1600px] px-6 py-8 lg:px-10"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
