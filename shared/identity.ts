import { z } from "zod";

export const userConstraintsSchema = z.object({
  hours: z.string().trim().max(60).nullish(),
  risk: z.string().trim().max(60).nullish(),
  working_mode: z.string().trim().max(120).nullish(),
  no_ai: z.string().trim().max(240).nullish(),
});

const identityListItemSchema = z.string().trim().min(1).max(160);

export const identityProfileSchema = z.object({
  skills: z.array(identityListItemSchema).max(12).default([]),
  priorRoles: z.array(identityListItemSchema).max(12).default([]),
  projects: z.array(identityListItemSchema).max(12).default([]),
  interests: z.array(identityListItemSchema).max(12).default([]),
  ambitionAreas: z.array(identityListItemSchema).max(12).default([]),
  proofAssets: z.array(identityListItemSchema).max(12).default([]),
  preferredArtifactTypes: z.array(identityListItemSchema).max(12).default([]),
});

export const updateIdentityProfileSchema = identityProfileSchema.partial();

export const identitySummarySchema = z.object({
  recurringThemes: z.array(z.string()).default([]),
  transferableStrengths: z.array(z.string()).default([]),
  ambitionClusters: z.array(z.string()).default([]),
  narrative: z.string(),
});

export const updateUserProfileSchema = z.object({
  role: z.string().trim().max(120).nullish(),
  years: z.string().trim().max(20).nullish(),
  domain: z.string().trim().max(120).nullish(),
  self_desc: z.string().trim().max(500).nullish(),
  become: z.string().trim().max(300).nullish(),
  build: z.string().trim().max(300).nullish(),
  frontier: z.string().trim().max(200).nullish(),
  portfolio: z.string().trim().max(500).nullish(),
  past_projects: z.string().trim().max(500).nullish(),
  constraints: userConstraintsSchema.nullish(),
  onboarding_complete: z.union([z.boolean(), z.literal("true"), z.literal("false")]).nullish(),
});

export type UserConstraints = z.infer<typeof userConstraintsSchema>;
export type IdentityProfile = z.infer<typeof identityProfileSchema>;
export type IdentitySummary = z.infer<typeof identitySummarySchema>;
export type UpdateIdentityProfileInput = z.infer<typeof updateIdentityProfileSchema>;
export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>;

export function createEmptyIdentityProfile(): IdentityProfile {
  return {
    skills: [],
    priorRoles: [],
    projects: [],
    interests: [],
    ambitionAreas: [],
    proofAssets: [],
    preferredArtifactTypes: [],
  };
}

function normalizeList(items: unknown): string[] {
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean)
    .filter((item, index, source) => source.indexOf(item) === index);
}

export function normalizeIdentityProfile(value: unknown): IdentityProfile {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return createEmptyIdentityProfile();
  }

  const profile = value as Record<string, unknown>;

  return {
    skills: normalizeList(profile.skills),
    priorRoles: normalizeList(profile.priorRoles),
    projects: normalizeList(profile.projects),
    interests: normalizeList(profile.interests),
    ambitionAreas: normalizeList(profile.ambitionAreas),
    proofAssets: normalizeList(profile.proofAssets),
    preferredArtifactTypes: normalizeList(profile.preferredArtifactTypes),
  };
}

export function splitTextList(value: string | null | undefined) {
  if (!value) return [];

  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item, index, source) => source.indexOf(item) === index);
}

export function buildIdentitySummary(input: {
  role?: string | null;
  domain?: string | null;
  frontier?: string | null;
  build?: string | null;
  self_desc?: string | null;
  profile: IdentityProfile;
}): IdentitySummary {
  const recurringThemes = [
    input.role,
    input.domain,
    input.frontier,
    ...input.profile.interests,
  ]
    .map((item) => item?.trim())
    .filter(Boolean)
    .slice(0, 4) as string[];

  const transferableStrengths = [
    ...input.profile.skills,
    ...input.profile.priorRoles,
  ].slice(0, 4);

  const ambitionClusters = [
    ...input.profile.ambitionAreas,
    input.build?.trim(),
    input.frontier?.trim(),
  ]
    .filter(Boolean)
    .slice(0, 4) as string[];

  const narrativeParts = [
    input.self_desc?.trim(),
    input.role ? `Current role: ${input.role.trim()}.` : null,
    ambitionClusters[0] ? `Top ambition: ${ambitionClusters[0]}.` : null,
    transferableStrengths[0] ? `Strongest wedge: ${transferableStrengths[0]}.` : null,
  ].filter(Boolean);

  return {
    recurringThemes,
    transferableStrengths,
    ambitionClusters,
    narrative:
      narrativeParts.join(" ") ||
      "Your identity profile is ready to anchor adjacent-path recommendations.",
  };
}
