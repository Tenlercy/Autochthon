import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export default function PersonalizationLoading({
  title = "Syncing your workspace",
  description = "Loading your role, frontier, and sprint context.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="app-theme-panel rounded-[28px] border border-white/[0.08] bg-white/[0.03] p-6"
      style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05), 0 16px 48px rgba(0,0,0,0.35)" }}
    >
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10">
          <Sparkles className="h-4.5 w-4.5 text-cyan-300" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-cyan-300">Personalization</p>
          <h3 className="mt-1 text-[18px] font-semibold text-white">{title}</h3>
          <p className="mt-2 text-[13px] leading-6 text-slate-400">{description}</p>
        </div>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4"
          >
            <div className="h-3 w-24 rounded-full bg-white/[0.08]" />
            <div className="mt-3 h-8 rounded-2xl bg-white/[0.06]" />
            <div className="mt-2 h-3 w-2/3 rounded-full bg-white/[0.05]" />
          </div>
        ))}
      </div>
    </motion.div>
  );
}
