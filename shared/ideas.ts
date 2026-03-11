import { z } from "zod";

export const ideaStatusSchema = z.enum(["new", "scored", "sprint", "archived"]);
export const ideaSourceSchema = z.enum(["seeded", "custom"]);

export const ideaSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  status: ideaStatusSchema,
  score: z.number(),
  category: z.string(),
  horizon: z.string(),
  color: z.string(),
  tagColor: z.string(),
  source: ideaSourceSchema,
});

export const createIdeaSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(500).optional().default(""),
});

export const updateIdeaSchema = z.object({
  status: ideaStatusSchema.optional(),
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().max(500).optional(),
});

export type IdeaStatus = z.infer<typeof ideaStatusSchema>;
export type IdeaSource = z.infer<typeof ideaSourceSchema>;
export type Idea = z.infer<typeof ideaSchema>;
export type CreateIdeaInput = z.infer<typeof createIdeaSchema>;
export type UpdateIdeaInput = z.infer<typeof updateIdeaSchema>;
