import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { type User, type InsertUser } from "@shared/schema";
import { type CreateIdeaInput, type Idea, type UpdateIdeaInput } from "@shared/ideas";
import { createEmptyIdentityProfile, normalizeIdentityProfile } from "@shared/identity";
import { type Sprint, type TaskStatus } from "@shared/projects";
import { type Artifact, type CreateArtifactInput, type UpdateArtifactInput } from "@shared/artifacts";
import { type CreateReviewInput, type Review } from "@shared/reviews";

type StoreShape = {
  users: User[];
  ideasByUsername: Record<string, Idea[]>;
  sprintsByUsername: Record<string, Sprint[]>;
  artifactsByUsername: Record<string, Artifact[]>;
  reviewsByUsername: Record<string, Review[]>;
  nextIdeaId: number;
  nextSprintId: number;
  nextTaskId: number;
  nextArtifactId: number;
  nextReviewId: number;
};

const STORE_PATH = path.resolve(process.cwd(), "server/data/demo-store.json");

function createEmptyStore(): StoreShape {
  return {
    users: [],
    ideasByUsername: {},
    sprintsByUsername: {},
    artifactsByUsername: {},
    reviewsByUsername: {},
    nextIdeaId: 1000,
    nextSprintId: 100,
    nextTaskId: 1000,
    nextArtifactId: 100,
    nextReviewId: 100,
  };
}

async function loadStore(): Promise<StoreShape> {
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users as User[] : [],
      ideasByUsername: parsed.ideasByUsername && typeof parsed.ideasByUsername === "object"
        ? parsed.ideasByUsername as Record<string, Idea[]>
        : {},
      sprintsByUsername: parsed.sprintsByUsername && typeof parsed.sprintsByUsername === "object"
        ? parsed.sprintsByUsername as Record<string, Sprint[]>
        : {},
      artifactsByUsername: parsed.artifactsByUsername && typeof parsed.artifactsByUsername === "object"
        ? parsed.artifactsByUsername as Record<string, Artifact[]>
        : {},
      reviewsByUsername: parsed.reviewsByUsername && typeof parsed.reviewsByUsername === "object"
        ? parsed.reviewsByUsername as Record<string, Review[]>
        : {},
      nextIdeaId: typeof parsed.nextIdeaId === "number" ? parsed.nextIdeaId : 1000,
      nextSprintId: typeof parsed.nextSprintId === "number" ? parsed.nextSprintId : 100,
      nextTaskId: typeof parsed.nextTaskId === "number" ? parsed.nextTaskId : 1000,
      nextArtifactId: typeof parsed.nextArtifactId === "number" ? parsed.nextArtifactId : 100,
      nextReviewId: typeof parsed.nextReviewId === "number" ? parsed.nextReviewId : 100,
    };
  } catch {
    return createEmptyStore();
  }
}

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserProfile(id: string, profile: Partial<User>): Promise<User | undefined>;
  getOrCreateUser(username: string): Promise<User>;
  getIdeas(username: string): Promise<Idea[]>;
  saveIdeas(username: string, ideas: Idea[]): Promise<Idea[]>;
  createIdea(username: string, input: CreateIdeaInput): Promise<Idea>;
  updateIdea(username: string, ideaId: number, updates: UpdateIdeaInput): Promise<Idea | undefined>;
  getSprints(username: string): Promise<Sprint[]>;
  saveSprints(username: string, sprints: Sprint[]): Promise<Sprint[]>;
  allocateSprintId(): Promise<number>;
  allocateTaskIds(count: number): Promise<number[]>;
  updateTaskStatus(username: string, sprintId: number, taskId: number, status: TaskStatus): Promise<Sprint | undefined>;
  getArtifacts(username: string): Promise<Artifact[]>;
  saveArtifacts(username: string, artifacts: Artifact[]): Promise<Artifact[]>;
  createArtifact(username: string, input: CreateArtifactInput & { content: string; status?: Artifact["status"]; version?: number; source?: Artifact["source"] }): Promise<Artifact>;
  getArtifact(username: string, artifactId: number): Promise<Artifact | undefined>;
  updateArtifact(username: string, artifactId: number, updates: UpdateArtifactInput & { version?: number }): Promise<Artifact | undefined>;
  getReviews(username: string): Promise<Review[]>;
  saveReviews(username: string, reviews: Review[]): Promise<Review[]>;
  createReview(username: string, input: CreateReviewInput & { recommendationEffect: string }): Promise<Review>;
}

export class FileStorage implements IStorage {
  private store = createEmptyStore();
  private ready: Promise<void>;

  constructor() {
    this.ready = this.initialize();
  }

  private async initialize() {
    this.store = await loadStore();
  }

  private async ensureReady() {
    await this.ready;
  }

  private async flush() {
    await mkdir(path.dirname(STORE_PATH), { recursive: true });
    await writeFile(STORE_PATH, JSON.stringify(this.store, null, 2), "utf8");
  }

  async getUser(id: string): Promise<User | undefined> {
    await this.ensureReady();
    return this.store.users.find((user) => user.id === id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    await this.ensureReady();
    return this.store.users.find((user) => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    await this.ensureReady();
    const user: User = {
      ...insertUser,
      id: randomUUID(),
      identity_profile: normalizeIdentityProfile(
        insertUser.identity_profile ?? createEmptyIdentityProfile(),
      ),
    } as User;
    this.store.users.push(user);
    await this.flush();
    return user;
  }

  async updateUserProfile(id: string, profile: Partial<User>): Promise<User | undefined> {
    await this.ensureReady();
    const index = this.store.users.findIndex((user) => user.id === id);
    if (index === -1) return undefined;

    const updated = { ...this.store.users[index], ...profile };
    this.store.users[index] = updated;
    await this.flush();
    return updated;
  }

  async getOrCreateUser(username: string): Promise<User> {
    await this.ensureReady();
    const existing = await this.getUserByUsername(username);
    if (existing) return existing;

    return this.createUser({
      username,
      password: randomUUID(),
      identity_profile: createEmptyIdentityProfile(),
      onboarding_complete: false,
    } as InsertUser);
  }

  async getIdeas(username: string): Promise<Idea[]> {
    await this.ensureReady();
    return this.store.ideasByUsername[username] ?? [];
  }

  async saveIdeas(username: string, ideas: Idea[]): Promise<Idea[]> {
    await this.ensureReady();
    this.store.ideasByUsername[username] = ideas;
    await this.flush();
    return ideas;
  }

  async createIdea(username: string, input: CreateIdeaInput): Promise<Idea> {
    await this.ensureReady();
    const idea: Idea = {
      id: this.store.nextIdeaId++,
      title: input.title.trim(),
      description: input.description.trim() || "No description yet.",
      status: "new",
      score: Math.floor(30 + Math.random() * 30),
      category: "Idea",
      horizon: "TBD",
      color: "from-violet-500/15 via-transparent to-transparent",
      tagColor: "bg-violet-500/10 text-violet-300 border-violet-500/20",
      source: "custom",
    };

    const currentIdeas = this.store.ideasByUsername[username] ?? [];
    this.store.ideasByUsername[username] = [idea, ...currentIdeas];
    await this.flush();
    return idea;
  }

  async updateIdea(username: string, ideaId: number, updates: UpdateIdeaInput): Promise<Idea | undefined> {
    await this.ensureReady();
    const currentIdeas = this.store.ideasByUsername[username] ?? [];
    const index = currentIdeas.findIndex((idea) => idea.id === ideaId);
    if (index === -1) return undefined;

    const updated = {
      ...currentIdeas[index],
      ...updates,
    };

    currentIdeas[index] = updated;
    this.store.ideasByUsername[username] = currentIdeas;
    await this.flush();
    return updated;
  }

  async getSprints(username: string): Promise<Sprint[]> {
    await this.ensureReady();
    return this.store.sprintsByUsername[username] ?? [];
  }

  async saveSprints(username: string, sprints: Sprint[]): Promise<Sprint[]> {
    await this.ensureReady();
    this.store.sprintsByUsername[username] = sprints;
    await this.flush();
    return sprints;
  }

  async allocateSprintId(): Promise<number> {
    await this.ensureReady();
    const id = this.store.nextSprintId++;
    await this.flush();
    return id;
  }

  async allocateTaskIds(count: number): Promise<number[]> {
    await this.ensureReady();
    const ids = Array.from({ length: count }, () => this.store.nextTaskId++);
    await this.flush();
    return ids;
  }

  async updateTaskStatus(username: string, sprintId: number, taskId: number, status: TaskStatus): Promise<Sprint | undefined> {
    await this.ensureReady();
    const currentSprints = this.store.sprintsByUsername[username] ?? [];
    const sprintIndex = currentSprints.findIndex((sprint) => sprint.id === sprintId);
    if (sprintIndex === -1) return undefined;

    const taskIndex = currentSprints[sprintIndex].tasks.findIndex((task) => task.id === taskId);
    if (taskIndex === -1) return undefined;

    currentSprints[sprintIndex] = {
      ...currentSprints[sprintIndex],
      tasks: currentSprints[sprintIndex].tasks.map((task) =>
        task.id === taskId ? { ...task, status } : task,
      ),
    };
    this.store.sprintsByUsername[username] = currentSprints;
    await this.flush();
    return currentSprints[sprintIndex];
  }

  async getArtifacts(username: string): Promise<Artifact[]> {
    await this.ensureReady();
    return this.store.artifactsByUsername[username] ?? [];
  }

  async saveArtifacts(username: string, artifacts: Artifact[]): Promise<Artifact[]> {
    await this.ensureReady();
    this.store.artifactsByUsername[username] = artifacts;
    await this.flush();
    return artifacts;
  }

  async createArtifact(
    username: string,
    input: CreateArtifactInput & { content: string; status?: Artifact["status"]; version?: number; source?: Artifact["source"] },
  ): Promise<Artifact> {
    await this.ensureReady();
    const now = new Date().toISOString();
    const artifact: Artifact = {
      id: this.store.nextArtifactId++,
      title: input.title.trim(),
      type: input.type,
      status: input.status ?? "draft",
      summary: input.summary?.trim() || "New artifact draft",
      content: input.content,
      linkedSprintId: input.linkedSprintId ?? null,
      linkedFrontierNodeId: input.linkedFrontierNodeId ?? null,
      version: input.version ?? 1,
      source: input.source ?? "custom",
      createdAt: now,
      updatedAt: now,
    };

    const currentArtifacts = this.store.artifactsByUsername[username] ?? [];
    this.store.artifactsByUsername[username] = [artifact, ...currentArtifacts];
    await this.flush();
    return artifact;
  }

  async getArtifact(username: string, artifactId: number): Promise<Artifact | undefined> {
    await this.ensureReady();
    const artifacts = this.store.artifactsByUsername[username] ?? [];
    return artifacts.find((artifact) => artifact.id === artifactId);
  }

  async updateArtifact(username: string, artifactId: number, updates: UpdateArtifactInput & { version?: number }): Promise<Artifact | undefined> {
    await this.ensureReady();
    const artifacts = this.store.artifactsByUsername[username] ?? [];
    const index = artifacts.findIndex((artifact) => artifact.id === artifactId);
    if (index === -1) return undefined;

    const updated: Artifact = {
      ...artifacts[index],
      ...updates,
      updatedAt: new Date().toISOString(),
      version: updates.version ?? artifacts[index].version,
    };

    artifacts[index] = updated;
    this.store.artifactsByUsername[username] = artifacts;
    await this.flush();
    return updated;
  }

  async getReviews(username: string): Promise<Review[]> {
    await this.ensureReady();
    return this.store.reviewsByUsername[username] ?? [];
  }

  async saveReviews(username: string, reviews: Review[]): Promise<Review[]> {
    await this.ensureReady();
    this.store.reviewsByUsername[username] = reviews;
    await this.flush();
    return reviews;
  }

  async createReview(username: string, input: CreateReviewInput & { recommendationEffect: string }): Promise<Review> {
    await this.ensureReady();
    const review: Review = {
      id: this.store.nextReviewId++,
      linkedSprintId: input.linkedSprintId ?? null,
      linkedFrontierNodeId: input.linkedFrontierNodeId ?? null,
      outcome: input.outcome,
      notes: input.notes.trim(),
      confidenceDelta: input.confidenceDelta,
      nextMove: input.nextMove.trim(),
      recommendationEffect: input.recommendationEffect,
      createdAt: new Date().toISOString(),
    };

    const reviews = this.store.reviewsByUsername[username] ?? [];
    this.store.reviewsByUsername[username] = [review, ...reviews];
    await this.flush();
    return review;
  }
}

export const storage = new FileStorage();
