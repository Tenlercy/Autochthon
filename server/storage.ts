import { type User, type InsertUser } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserProfile(id: string, profile: Partial<User>): Promise<User | undefined>;
  getOrCreateUser(username: string): Promise<User>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private defaultUser: User | null = null;

  constructor() {
    this.users = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id } as User;
    this.users.set(id, user);
    return user;
  }

  async updateUserProfile(id: string, profile: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...profile };
    this.users.set(id, updated);
    return updated;
  }

  async getOrCreateUser(username: string): Promise<User> {
    let user = await this.getUserByUsername(username);
    if (!user) {
      user = await this.createUser({
        username,
        password: "demo",
        onboarding_complete: "false",
      } as InsertUser);
    }
    return user;
  }
}

export const storage = new MemStorage();
