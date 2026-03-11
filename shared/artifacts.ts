import { z } from "zod";

export const artifactTypeSchema = z.enum(["prd", "memo", "deck", "brief", "case_study", "narrative"]);
export const artifactStatusSchema = z.enum(["draft", "in_review", "final", "published"]);
export const artifactSourceSchema = z.enum(["seeded", "custom"]);

export const artifactSchema = z.object({
  id: z.number(),
  title: z.string().trim().min(1).max(160),
  type: artifactTypeSchema,
  status: artifactStatusSchema,
  summary: z.string().trim().min(1).max(320),
  content: z.string().trim().min(1),
  linkedSprintId: z.number().nullable().optional(),
  linkedFrontierNodeId: z.string().trim().max(80).nullable().optional(),
  version: z.number().int().min(1),
  source: artifactSourceSchema.default("custom"),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const createArtifactSchema = z.object({
  title: z.string().trim().min(1).max(160),
  type: artifactTypeSchema,
  summary: z.string().trim().min(1).max(320).optional(),
  linkedSprintId: z.number().int().positive().nullable().optional(),
  linkedFrontierNodeId: z.string().trim().max(80).nullable().optional(),
});

export const updateArtifactSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  type: artifactTypeSchema.optional(),
  status: artifactStatusSchema.optional(),
  summary: z.string().trim().min(1).max(320).optional(),
  content: z.string().trim().min(1).optional(),
  linkedSprintId: z.number().int().positive().nullable().optional(),
  linkedFrontierNodeId: z.string().trim().max(80).nullable().optional(),
});

export type ArtifactType = z.infer<typeof artifactTypeSchema>;
export type ArtifactStatus = z.infer<typeof artifactStatusSchema>;
export type ArtifactSource = z.infer<typeof artifactSourceSchema>;
export type Artifact = z.infer<typeof artifactSchema>;
export type CreateArtifactInput = z.infer<typeof createArtifactSchema>;
export type UpdateArtifactInput = z.infer<typeof updateArtifactSchema>;

export function createArtifactScaffold(type: ArtifactType, title: string, context?: string) {
  const heading = title.trim();
  const contextLine = context?.trim()
    ? `Context: ${context.trim()}`
    : "Context: Capture the current sprint goal, user signal, and why this output matters now.";

  const sections: Record<ArtifactType, string[]> = {
    prd: [
      `# ${heading}`,
      "",
      "## Problem",
      contextLine,
      "",
      "## User",
      "- Primary user",
      "- Pain point",
      "- Existing workaround",
      "",
      "## Scope",
      "- Must ship",
      "- Can wait",
      "",
      "## Success Criteria",
      "- Metric",
      "- Proof of usefulness",
    ],
    memo: [
      `# ${heading}`,
      "",
      "## Recommendation",
      contextLine,
      "",
      "## Why Now",
      "- Signal 1",
      "- Signal 2",
      "",
      "## Risks",
      "- Risk",
      "",
      "## Next Move",
      "- Concrete action for this week",
    ],
    deck: [
      `# ${heading}`,
      "",
      "## Slide 1 - Thesis",
      contextLine,
      "",
      "## Slide 2 - Problem",
      "- Why this matters",
      "",
      "## Slide 3 - Approach",
      "- What changes",
      "",
      "## Slide 4 - Evidence",
      "- Proof points",
      "",
      "## Slide 5 - Ask",
      "- Decision or next step",
    ],
    brief: [
      `# ${heading}`,
      "",
      "## Objective",
      contextLine,
      "",
      "## Audience",
      "- Who this is for",
      "",
      "## Core Message",
      "- Main point",
      "",
      "## Deliverable",
      "- What to produce",
      "",
      "## Constraints",
      "- Time",
      "- Quality bar",
    ],
    case_study: [
      `# ${heading}`,
      "",
      "## Situation",
      contextLine,
      "",
      "## Actions",
      "- What you did",
      "",
      "## Result",
      "- Outcome",
      "",
      "## Transferable Lesson",
      "- Why this matters for future work",
    ],
    narrative: [
      `# ${heading}`,
      "",
      "## Arc",
      contextLine,
      "",
      "## Starting Point",
      "- Where things stood before",
      "",
      "## Shift",
      "- What changed",
      "",
      "## Evidence",
      "- Concrete proof",
      "",
      "## Closing",
      "- What happens next",
    ],
  };

  return sections[type].join("\n");
}
