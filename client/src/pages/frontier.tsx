import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Zap, Lock, ChevronRight, Eye, EyeOff, Sparkles } from "lucide-react";
import { useDashboard } from "@/hooks/use-dashboard";
import { useProjects } from "@/hooks/use-projects";
import { isOnboardingComplete, useUser } from "@/hooks/use-user";
import PersonalizationLoading from "@/components/personalization-loading";

type Page = "home" | "frontier" | "identity" | "onboarding" | "agents" | "ideas" | "projects" | "artifacts" | "reviews";

const edges = [
  { from: "current", to: "ai-builder", color: "rgba(34,211,238,0.5)" },
  { from: "current", to: "operator-founder", color: "rgba(52,211,153,0.5)" },
  { from: "current", to: "advisor", color: "rgba(251,191,36,0.5)" },
  { from: "current", to: "productized", color: "rgba(244,114,182,0.5)" },
  { from: "ai-builder", to: "productized", color: "rgba(139,92,246,0.35)" },
  { from: "operator-founder", to: "advisor", color: "rgba(52,211,153,0.3)" },
  { from: "advisor", to: "content", color: "rgba(100,116,139,0.25)" },
  { from: "productized", to: "content", color: "rgba(100,116,139,0.25)" },
];

function buildNodes(role: string, frontier: string, primarySkill: string, buildGoal: string, onboardingComplete: boolean) {
  return [
    {
      id: "current",
      title: role,
      subtitle: onboardingComplete ? "Current role anchor" : "Current role",
      x: 42, y: 44,
      size: "large",
      unlocked: true,
      gradient: "from-violet-500 via-fuchsia-500 to-purple-600",
      glow: "rgba(139,92,246,0.5)",
      connections: ["ai-builder", "advisor", "productized"],
      why: `Your home base. Every adjacent path should compound ${role.toLowerCase()}, not discard it.`,
      adjacency: 100,
    },
    {
      id: "ai-builder",
      title: frontier,
      subtitle: "Highest adjacency",
      x: 18, y: 16,
      size: "medium",
      unlocked: true,
      gradient: "from-cyan-400 via-sky-500 to-blue-500",
      glow: "rgba(34,211,238,0.45)",
      connections: ["operator-founder", "productized"],
      why: `This is the cleanest expansion path from ${role.toLowerCase()} into the frontier you named.`,
      adjacency: 88,
    },
    {
      id: "operator-founder",
      title: "Operator / Founder",
      subtitle: onboardingComplete ? "Leverage play" : "Emerging path",
      x: 68, y: 12,
      size: "medium",
      unlocked: true,
      gradient: "from-emerald-400 via-teal-400 to-cyan-500",
      glow: "rgba(52,211,153,0.45)",
      connections: ["advisor"],
      why: `A credible path if "${buildGoal}" starts behaving like a repeatable venture wedge.`,
      adjacency: 72,
    },
    {
      id: "advisor",
      title: "Advisor / Studio",
      subtitle: `${primarySkill} monetization`,
      x: 20, y: 70,
      size: "medium",
      unlocked: true,
      gradient: "from-amber-400 via-orange-400 to-yellow-500",
      glow: "rgba(251,191,36,0.45)",
      connections: ["content"],
      why: `Your ${primarySkill.toLowerCase()} can be packaged into a service or studio-style offer.`,
      adjacency: 65,
    },
    {
      id: "productized",
      title: buildGoal,
      subtitle: onboardingComplete ? "Primary build" : "Venture node",
      x: 50, y: 58,
      size: "medium",
      unlocked: true,
      gradient: "from-rose-400 via-pink-500 to-fuchsia-600",
      glow: "rgba(244,114,182,0.45)",
      connections: ["content"],
      why: "This is the most direct path to tangible output in the next seven days.",
      adjacency: 58,
    },
    {
      id: "content",
      title: "Content / IP",
      subtitle: onboardingComplete ? "Signal amplifier" : "Brand extension",
      x: 76, y: 72,
      size: "small",
      unlocked: onboardingComplete,
      gradient: onboardingComplete ? "from-slate-400 to-slate-500" : "from-slate-500 to-slate-600",
      glow: "rgba(100,116,139,0.3)",
      connections: [],
      why: `Use content to document the frontier you are exploring and strengthen distribution around ${buildGoal.toLowerCase()}.`,
      adjacency: onboardingComplete ? 48 : 34,
    },
    {
      id: "venture",
      title: "Venture Path",
      subtitle: onboardingComplete ? "Unlocked by execution" : "Undiscovered",
      x: 86, y: 36,
      size: "small",
      unlocked: onboardingComplete,
      gradient: onboardingComplete ? "from-cyan-700 to-violet-700" : "from-slate-600 to-slate-700",
      glow: onboardingComplete ? "rgba(94,234,212,0.24)" : "rgba(71,85,105,0.2)",
      connections: [],
      why: "This becomes real after repeated output and market feedback, not before.",
      adjacency: onboardingComplete ? 41 : 21,
    },
  ] as const;
}

function getNodeByIdForEdge(nodes: ReturnType<typeof buildNodes>, id: string) {
  return nodes.find((n) => n.id === id);
}

function sizeClass(size: string) {
  if (size === "large") return { w: 140, h: 80 };
  if (size === "medium") return { w: 120, h: 68 };
  return { w: 100, h: 58 };
}

function FrontierNode({
  node,
  selected,
  onSelect,
}: {
  node: ReturnType<typeof buildNodes>[number];
  selected: boolean;
  onSelect: () => void;
}) {
  const dims = sizeClass(node.size);

  return (
    <motion.div
      data-testid={`frontier-node-${node.id}`}
      onClick={onSelect}
      whileHover={{ scale: 1.06, zIndex: 50 }}
      whileTap={{ scale: 0.97 }}
      animate={selected ? { scale: 1.08 } : { scale: 1 }}
      transition={{ duration: 0.2 }}
      className="absolute cursor-pointer"
      style={{
        left: `${node.x}%`,
        top: `${node.y}%`,
        transform: "translate(-50%, -50%)",
        width: dims.w,
        zIndex: selected ? 40 : 10,
      }}
    >
      {/* Glow */}
      {node.unlocked && (
        <motion.div
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="absolute -inset-3 rounded-3xl"
          style={{ background: `radial-gradient(ellipse, ${node.glow}, transparent 70%)`, filter: "blur(8px)" }}
        />
      )}
      {/* Card */}
      <div
        className={`relative rounded-2xl border p-[1.5px] transition-all duration-200 ${
          selected ? "shadow-2xl" : ""
        }`}
        style={{
          background: `linear-gradient(135deg, ${node.unlocked ? node.glow : "rgba(255,255,255,0.05)"}, transparent)`,
          borderColor: selected ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)",
        }}
      >
        <div
          className="rounded-[14px] px-3 py-2.5"
          style={{
            background: node.unlocked
              ? "rgba(5,8,20,0.92)"
              : "rgba(10,12,25,0.95)",
            backdropFilter: "blur(20px)",
          }}
        >
          {!node.unlocked && (
            <Lock className="mb-1 h-3 w-3 text-slate-600" />
          )}
          <p className={`text-[12px] font-semibold ${node.unlocked ? "text-white" : "text-slate-600"}`}>
            {node.title}
          </p>
          <p className={`text-[10px] mt-0.5 ${node.unlocked ? "text-slate-400" : "text-slate-700"}`}>
            {node.subtitle}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function FrontierPage({ onNavigate }: { onNavigate?: (page: Page) => void }) {
  const [selected, setSelected] = useState<string | null>("current");
  const [showLocked, setShowLocked] = useState(true);
  const [launchMessage, setLaunchMessage] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { user } = useUser();
  const { data: dashboard, isLoading: isDashboardLoading } = useDashboard();
  const { createAutopilotSprint, isSaving } = useProjects();

  const role = user?.role || dashboard?.currentRole || "Product builder";
  const frontier = user?.frontier || "AI systems";
  const primarySkill = user?.skills?.split(",")[0]?.trim() || "core strength";
  const buildGoal = user?.build || dashboard?.activeSprintName || "7-day MVP";
  const onboardingComplete = isOnboardingComplete(user);
  const nodes = buildNodes(role, frontier, primarySkill, buildGoal, onboardingComplete);

  const selectedNode = nodes.find((n) => n.id === selected);
  const visibleNodes = showLocked ? nodes : nodes.filter((n) => n.unlocked);

  useEffect(() => {
    if (showLocked) return;
    if (!selectedNode || selectedNode.unlocked) return;
    setSelected("current");
  }, [selectedNode, showLocked]);

  async function handleExploreSelectedNode() {
    if (!selectedNode) return;

    if (!selectedNode.unlocked) {
      onNavigate?.("onboarding");
      return;
    }

    if (selectedNode.id !== "current" && selectedNode.id !== "venture") {
      try {
        setLaunchMessage("Autopilot is drafting and activating a sprint for this path.");
        await createAutopilotSprint({
          targetId: selectedNode.id,
          targetTitle: selectedNode.title,
          targetWhy: selectedNode.why,
        });
        setLaunchMessage(`Autopilot activated a sprint for ${selectedNode.title}.`);
        onNavigate?.("projects");
        return;
      } catch (error) {
        setLaunchMessage("Could not launch autopilot for this path.");
        return;
      }
    }

    const destinationByNode: Record<string, Page> = {
      current: "home",
      "ai-builder": "projects",
      "operator-founder": "projects",
      advisor: "ideas",
      productized: "projects",
      content: "ideas",
      venture: "agents",
    };

    onNavigate?.(destinationByNode[selectedNode.id] ?? "home");
  }

  let exploreLabel = "Select a path";
  if (selectedNode) {
    if (!selectedNode.unlocked) {
      exploreLabel = "Complete onboarding to unlock";
    } else if (selectedNode.id !== "current" && selectedNode.id !== "venture") {
      exploreLabel = "Launch autopilot sprint";
    } else if (selectedNode.id === "venture") {
      exploreLabel = "Open agent team";
    } else {
      exploreLabel = "Return to command center";
    }
  }

  if (onboardingComplete && isDashboardLoading && !dashboard) {
    return (
      <PersonalizationLoading
        title="Loading your frontier map"
        description="Rebuilding adjacency paths from your current role, frontier, and active build."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-1 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/8 px-3 py-1.5">
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-cyan-300">Frontier Map</span>
        </div>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
          Role adjacency, latent potential &amp; expansion paths
        </h2>
        <p className="mt-2.5 max-w-3xl text-[14px] leading-6 text-slate-500">
          The map is anchored around {role}, then expands toward {frontier} and adjacent monetization
          paths based on the signals you have already provided.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid gap-6 xl:grid-cols-[1fr_340px]"
      >
        {/* Map */}
        <div
          ref={containerRef}
          className="relative overflow-hidden rounded-[32px]"
          style={{
            height: 580,
            background:
              "radial-gradient(ellipse at center, rgba(10,15,40,1) 0%, rgba(2,5,16,1) 100%)",
            border: "1px solid rgba(255,255,255,0.06)",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.04), 0 32px 64px rgba(0,0,0,0.6)",
          }}
        >
          {/* Grid overlay */}
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />

          {/* Ambient glows */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/3 left-1/3 h-64 w-64 rounded-full bg-violet-600/10 blur-[80px]" />
            <div className="absolute top-1/4 right-1/4 h-48 w-48 rounded-full bg-cyan-500/8 blur-[60px]" />
            <div className="absolute bottom-1/4 left-1/4 h-40 w-40 rounded-full bg-amber-500/8 blur-[60px]" />
          </div>

          {/* SVG edges */}
          <svg className="absolute inset-0 h-full w-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {edges.map((edge) => {
              const fromNode = getNodeByIdForEdge(nodes, edge.from);
              const toNode = getNodeByIdForEdge(nodes, edge.to);
              if (!fromNode || !toNode) return null;
              const isVisible =
                showLocked ||
                (fromNode.unlocked && toNode.unlocked);
              if (!isVisible) return null;
              const isHighlighted =
                selected === edge.from || selected === edge.to;
              const mx = (fromNode.x + toNode.x) / 2;
              const my = (fromNode.y + toNode.y) / 2 - 8;
              return (
                <motion.path
                  key={`${edge.from}-${edge.to}`}
                  d={`M ${fromNode.x} ${fromNode.y} Q ${mx} ${my} ${toNode.x} ${toNode.y}`}
                  stroke={edge.color}
                  strokeWidth={isHighlighted ? "0.6" : "0.35"}
                  fill="none"
                  strokeDasharray="2 2"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: 1,
                    opacity: isHighlighted ? 0.9 : 0.45,
                  }}
                  transition={{ duration: 1.5, delay: 0.3 }}
                />
              );
            })}
          </svg>

          {/* Nodes */}
          {visibleNodes.map((node) => (
            <FrontierNode
              key={node.id}
              node={node}
              selected={selected === node.id}
              onSelect={() => setSelected(selected === node.id ? null : node.id)}
            />
          ))}

          {/* Toggle locked button */}
          <button
            data-testid="button-toggle-locked"
            onClick={() => setShowLocked(!showLocked)}
            className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full border border-white/10 bg-black/50 px-3 py-2 text-[12px] text-slate-400 backdrop-blur-xl transition hover:text-white"
          >
            {showLocked ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {showLocked ? "Hide locked" : "Show locked"}
          </button>

          {/* Legend */}
          <div className="absolute top-4 left-4 flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-3 py-1.5 backdrop-blur-xl">
              <div className="h-2 w-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500" />
              <span className="text-[11px] text-slate-400">Unlocked</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-3 py-1.5 backdrop-blur-xl">
              <div className="h-2 w-2 rounded-full bg-slate-600" />
              <span className="text-[11px] text-slate-500">Locked</span>
            </div>
          </div>
        </div>

        {/* Detail panel */}
        <div className="space-y-4">
          {selectedNode ? (
            <motion.div
              key={selectedNode.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="rounded-[28px] border border-white/[0.08] bg-white/[0.02] p-6"
              style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05), 0 8px 32px rgba(0,0,0,0.4)" }}
            >
              {/* Node header */}
              <div
                className="mb-5 rounded-2xl border border-white/[0.06] p-[1.5px]"
                style={{
                  background: `linear-gradient(135deg, ${selectedNode.glow}, transparent)`,
                }}
              >
                <div className="rounded-[14px] bg-black/80 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[18px] font-semibold text-white">{selectedNode.title}</p>
                      <p className="text-[13px] text-slate-400">{selectedNode.subtitle}</p>
                    </div>
                    <div
                      className={`rounded-xl px-2.5 py-1.5 text-[11px] font-medium ${
                        selectedNode.unlocked
                          ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                          : "border border-slate-700 bg-slate-800 text-slate-500"
                      }`}
                    >
                      {selectedNode.unlocked ? "Unlocked" : "Locked"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Adjacency */}
              <div className="mb-5">
                <div className="mb-2 flex items-center justify-between text-[12px]">
                  <span className="text-slate-500">Frontier adjacency</span>
                  <span className="font-semibold text-white">{selectedNode.adjacency}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.05]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${selectedNode.adjacency}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className={`h-full rounded-full bg-gradient-to-r ${selectedNode.gradient}`}
                  />
                </div>
              </div>

              {/* Why */}
              <div className="mb-5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-slate-600">Why this fits you</p>
                <p className="text-[13px] leading-5 text-slate-300">{selectedNode.why}</p>
              </div>

              {/* Connected nodes */}
              {selectedNode.connections.length > 0 && (
                <div>
                  <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-slate-600">Connects to</p>
                  <div className="space-y-1.5">
                    {selectedNode.connections.map((connId) => {
                      const conn = nodes.find((n) => n.id === connId);
                      if (!conn) return null;
                      return (
                        <button
                          key={connId}
                          data-testid={`connect-${connId}`}
                          onClick={() => setSelected(connId)}
                          className="flex w-full items-center justify-between rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2 text-left transition hover:border-white/10 hover:bg-white/[0.04]"
                        >
                          <span className="text-[12px] font-medium text-slate-300">{conn.title}</span>
                          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedNode.unlocked && (
                <button
                  data-testid={`button-explore-${selectedNode.id}`}
                  onClick={handleExploreSelectedNode}
                  disabled={isSaving}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 py-3 text-[13px] font-semibold text-white transition hover:opacity-90"
                >
                  <Sparkles className="h-4 w-4" />
                  {isSaving ? "Launching..." : exploreLabel}
                </button>
              )}
              {!selectedNode.unlocked && (
                <button
                  data-testid={`button-explore-${selectedNode.id}`}
                  onClick={handleExploreSelectedNode}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.04] py-3 text-[13px] font-semibold text-slate-200 transition hover:bg-white/[0.06]"
                >
                  <Sparkles className="h-4 w-4" />
                  {exploreLabel}
                </button>
              )}
            </motion.div>
          ) : (
            <div className="rounded-[28px] border border-white/[0.05] bg-white/[0.02] p-6 text-center">
              <p className="text-[14px] text-slate-500">Select a node to explore</p>
            </div>
          )}

          {/* How the map works */}
          <div
            className="rounded-[28px] border border-white/[0.08] bg-white/[0.02] p-5"
            style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)" }}
          >
            <p className="mb-2 text-[13px] font-semibold text-white">Current signal</p>
            <p className="text-[13px] leading-6 text-slate-400">
              {launchMessage || dashboard?.nextAction || `Use ${buildGoal} as the proof point that unlocks more of the map.`}
            </p>
          </div>

          {/* How the map works */}
          <div
            className="rounded-[28px] border border-white/[0.08] bg-white/[0.02] p-5"
            style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)" }}
          >
            <p className="mb-3.5 text-[13px] font-semibold text-white">How the map lights up</p>
            <div className="space-y-3">
              {[
                { step: "1", title: "Identity signals", desc: "Role history, strengths, and ambition define your starting radius" },
                { step: "2", title: "Adjacency logic", desc: "Paths rank by capability transfer and observed curiosity" },
                { step: "3", title: "Action validation", desc: "Paths brighten as you act — projects and outputs change the graph" },
              ].map((item) => (
                <div key={item.step} className="flex gap-3">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 text-[10px] font-bold text-white">
                    {item.step}
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-slate-300">{item.title}</p>
                    <p className="text-[11px] leading-4 text-slate-600">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
