import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import type { IdentityProfile } from "./identity";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  // Onboarding Step 1: Identity & Current Role
  role: text("role"),
  years: text("years"),
  domain: text("domain"),
  self_desc: text("self_desc"),
  // Onboarding Step 2: Ambition & Direction
  become: text("become"),
  build: text("build"),
  frontier: text("frontier"),
  // Onboarding Step 3: Assets & Signals
  portfolio: text("portfolio"),
  past_projects: text("past_projects"),
  skills: text("skills"),
  identity_profile: json("identity_profile").$type<IdentityProfile | null>(),
  // Onboarding Step 4: Constraints & Style
  constraints: json("constraints"),
  // Additional metadata
  onboarding_complete: boolean("onboarding_complete").default(false),
});

// Zod schema for onboarding input validation
export const onboardingSchema = z.object({
  role: z.string().max(120).nullish(),
  years: z.string().max(20).nullish(),
  domain: z.string().max(120).nullish(),
  self_desc: z.string().max(500).nullish(),
  become: z.string().max(300).nullish(),
  build: z.string().max(300).nullish(),
  frontier: z.string().max(200).nullish(),
  portfolio: z.string().max(500).nullish(),
  past_projects: z.string().max(500).nullish(),
  skills: z.string().max(300).nullish(),
  constraints: z.object({
    hours: z.string().max(60).nullish(),
    risk: z.string().max(60).nullish(),
    working_mode: z.string().max(60).nullish(),
    no_ai: z.string().max(200).nullish(),
  }).nullish(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
  years: true,
  domain: true,
  self_desc: true,
  become: true,
  build: true,
  frontier: true,
  portfolio: true,
  past_projects: true,
  skills: true,
  identity_profile: true,
  constraints: true,
  onboarding_complete: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
