import { z } from "zod";

export const reviewOutcomeSchema = z.enum(["win", "mixed", "miss"]);

export const reviewSchema = z.object({
  id: z.number(),
  linkedSprintId: z.number().nullable().optional(),
  linkedFrontierNodeId: z.string().trim().max(80).nullable().optional(),
  outcome: reviewOutcomeSchema,
  notes: z.string().trim().min(1).max(2000),
  confidenceDelta: z.number().int().min(-5).max(5),
  nextMove: z.string().trim().min(1).max(240),
  recommendationEffect: z.string().trim().min(1).max(240),
  createdAt: z.string(),
});

export const createReviewSchema = z.object({
  linkedSprintId: z.number().int().positive().nullable().optional(),
  linkedFrontierNodeId: z.string().trim().max(80).nullable().optional(),
  outcome: reviewOutcomeSchema,
  notes: z.string().trim().min(1).max(2000),
  confidenceDelta: z.number().int().min(-5).max(5),
  nextMove: z.string().trim().min(1).max(240),
}).superRefine((value, ctx) => {
  if (!value.linkedSprintId && !value.linkedFrontierNodeId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Link the review to a sprint or frontier node.",
      path: ["linkedSprintId"],
    });
  }
});

export type ReviewOutcome = z.infer<typeof reviewOutcomeSchema>;
export type Review = z.infer<typeof reviewSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;

export function summarizeReviewEffect(outcome: ReviewOutcome, confidenceDelta: number, targetLabel: string) {
  const direction = confidenceDelta >= 0 ? "up" : "down";
  const amount = Math.abs(confidenceDelta);

  if (outcome === "win") {
    return `Boosted ${targetLabel} in future rankings. Confidence moved ${direction} by ${amount}.`;
  }

  if (outcome === "miss") {
    return `Reduced priority for ${targetLabel} until new evidence appears. Confidence moved ${direction} by ${amount}.`;
  }

  return `Kept ${targetLabel} active with a narrower scope. Confidence moved ${direction} by ${amount}.`;
}
