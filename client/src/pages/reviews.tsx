import { useMemo, useState } from "react";
import { BarChart3, CornerDownRight, Sparkles } from "lucide-react";
import { useProjects } from "@/hooks/use-projects";
import { useReviews } from "@/hooks/use-reviews";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ReviewOutcome } from "@shared/reviews";

type Page = "home" | "frontier" | "identity" | "onboarding" | "agents" | "ideas" | "projects" | "artifacts" | "reviews";

export default function ReviewsPage({ onNavigate }: { onNavigate?: (page: Page) => void }) {
  const { data: reviews = [], createReview, isSaving } = useReviews();
  const { data: projects = [] } = useProjects();
  const [form, setForm] = useState({
    linkedSprintId: "",
    outcome: "mixed" as ReviewOutcome,
    confidenceDelta: "1",
    nextMove: "",
    notes: "",
  });

  const reviewImpact = useMemo(() => {
    return reviews.reduce((acc, review) => acc + review.confidenceDelta, 0);
  }, [reviews]);

  async function handleSubmit() {
    if (!form.linkedSprintId || !form.nextMove.trim() || !form.notes.trim()) return;
    await createReview({
      linkedSprintId: Number(form.linkedSprintId),
      outcome: form.outcome,
      confidenceDelta: Number(form.confidenceDelta),
      nextMove: form.nextMove,
      notes: form.notes,
    });
    setForm({ linkedSprintId: "", outcome: "mixed", confidenceDelta: "1", nextMove: "", notes: "" });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[32px] border border-white/[0.08] bg-white/[0.03] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Reviews</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">Close the learning loop</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Record what happened after a sprint or frontier bet, capture how confidence changed, and keep the next move explicit instead of implied.
            </p>
          </div>
          <Button variant="outline" className="border-violet-500/30 bg-violet-500/10 text-violet-200" onClick={() => onNavigate?.("artifacts")}>
            Open artifacts
          </Button>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <section className="rounded-[28px] border border-white/[0.08] bg-white/[0.03] p-6">
          <div className="flex items-center gap-2 text-slate-400">
            <BarChart3 className="h-4 w-4" />
            <p className="text-xs uppercase tracking-[0.22em]">New review</p>
          </div>

          <div className="mt-4 space-y-3">
            <select
              value={form.linkedSprintId}
              onChange={(e) => setForm((current) => ({ ...current, linkedSprintId: e.target.value }))}
              className="h-11 w-full rounded-xl border border-white/10 bg-black/20 px-3 text-sm text-slate-200"
            >
              <option value="">Link to sprint</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>

            <div className="grid gap-3 md:grid-cols-2">
              <select
                value={form.outcome}
                onChange={(e) => setForm((current) => ({ ...current, outcome: e.target.value as ReviewOutcome }))}
                className="h-11 rounded-xl border border-white/10 bg-black/20 px-3 text-sm text-slate-200"
              >
                <option value="win">Win</option>
                <option value="mixed">Mixed</option>
                <option value="miss">Miss</option>
              </select>
              <Input
                type="number"
                min="-5"
                max="5"
                value={form.confidenceDelta}
                onChange={(e) => setForm((current) => ({ ...current, confidenceDelta: e.target.value }))}
                placeholder="Confidence delta"
              />
            </div>

            <Input
              value={form.nextMove}
              onChange={(e) => setForm((current) => ({ ...current, nextMove: e.target.value }))}
              placeholder="Next move"
            />

            <Textarea
              value={form.notes}
              onChange={(e) => setForm((current) => ({ ...current, notes: e.target.value }))}
              className="min-h-[180px] border-white/10 bg-black/20 text-slate-200"
              placeholder="What happened? What evidence changed your confidence?"
            />

            <Button onClick={() => void handleSubmit()} disabled={isSaving}>
              Submit review
            </Button>
          </div>
        </section>

        <section className="rounded-[28px] border border-white/[0.08] bg-white/[0.03] p-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[22px] border border-white/[0.06] bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Reviews logged</p>
              <p className="mt-3 text-3xl font-semibold text-white">{reviews.length}</p>
            </div>
            <div className="rounded-[22px] border border-white/[0.06] bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Net confidence</p>
              <p className="mt-3 text-3xl font-semibold text-white">{reviewImpact >= 0 ? `+${reviewImpact}` : reviewImpact}</p>
            </div>
            <div className="rounded-[22px] border border-white/[0.06] bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Current principle</p>
              <p className="mt-3 text-sm leading-6 text-slate-300">Reward paths that worked. Narrow or demote paths that did not.</p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {reviews.map((review) => (
              <div key={review.id} className="rounded-[22px] border border-white/[0.06] bg-black/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-400">
                      {review.outcome}
                    </span>
                    <span className="text-sm text-white">Sprint {review.linkedSprintId ?? "frontier"}</span>
                  </div>
                  <span className="text-xs text-slate-500">{new Date(review.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-300">{review.notes}</p>
                <div className="mt-4 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-3 text-sm text-cyan-100">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    <span>{review.recommendationEffect}</span>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2 text-sm text-slate-400">
                  <CornerDownRight className="h-4 w-4" />
                  <span>{review.nextMove}</span>
                </div>
              </div>
            ))}
            {reviews.length === 0 && (
              <div className="rounded-[22px] border border-dashed border-white/10 p-6 text-sm text-slate-500">
                No reviews yet. Log one after a sprint completes so future recommendations have feedback to work from.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
