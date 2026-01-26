import { users, type User, type InsertUser, claims, type Claim, type InsertClaim } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Claims
  getClaims(): Promise<Claim[]>;
  createClaim(claim: InsertClaim): Promise<Claim>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private claims: Map<number, Claim>;
  private currentClaimId: number;

  constructor() {
    this.users = new Map();
    this.claims = new Map();
    this.currentClaimId = 1;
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
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getClaims(): Promise<Claim[]> {
    return Array.from(this.claims.values()).sort((a, b) => 
      (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
    );
  }

  async createClaim(insertClaim: InsertClaim): Promise<Claim> {
    const id = this.currentClaimId++;
    const claim: Claim = { 
      ...insertClaim, 
      id, 
      createdAt: new Date(),
      voiceTranscript: insertClaim.voiceTranscript || null,
      imageScore: insertClaim.imageScore || null,
      riskScore: insertClaim.riskScore || null,
      confidenceScore: insertClaim.confidenceScore || null,
      status: insertClaim.status || "received",
      aiResponse: insertClaim.aiResponse || null,
      claimType: insertClaim.claimType || null,
      entities: insertClaim.entities || null,
      feedback: insertClaim.feedback || null
    };
    this.claims.set(id, claim);
    return claim;
  }
}

export const storage = new MemStorage();
