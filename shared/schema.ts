import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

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
  // Onboarding Step 4: Constraints & Style
  constraints: json("constraints"),
  // Additional metadata
  onboarding_complete: text("onboarding_complete").default("false"),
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
  constraints: true,
  onboarding_complete: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
