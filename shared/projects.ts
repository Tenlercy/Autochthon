import { z } from "zod";

export const taskStatusSchema = z.enum(["done", "active", "pending", "blocked"]);
export const sprintStatusSchema = z.enum(["active", "upcoming", "completed"]);
export const sprintSourceSchema = z.enum(["seeded", "autopilot"]);

export const sprintTaskSchema = z.object({
  id: z.number(),
  label: z.string(),
  status: taskStatusSchema,
  owner: z.string(),
});

export const sprintSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  status: sprintStatusSchema,
  progress: z.number(),
  daysLeft: z.number(),
  output: z.string(),
  gradient: z.string(),
  glow: z.string(),
  source: sprintSourceSchema.optional(),
  tasks: z.array(sprintTaskSchema),
});

export const updateTaskSchema = z.object({
  status: taskStatusSchema,
});

export const createAutopilotSprintSchema = z.object({
  targetId: z.string().trim().min(1).max(80),
  targetTitle: z.string().trim().min(1).max(160),
  targetWhy: z.string().trim().min(1).max(500),
});

export type TaskStatus = z.infer<typeof taskStatusSchema>;
export type SprintStatus = z.infer<typeof sprintStatusSchema>;
export type SprintSource = z.infer<typeof sprintSourceSchema>;
export type SprintTask = z.infer<typeof sprintTaskSchema>;
export type Sprint = z.infer<typeof sprintSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type CreateAutopilotSprintInput = z.infer<typeof createAutopilotSprintSchema>;
