import { 
  users, 
  verificationTokens, 
  verifications,
  type User, 
  type InsertUser,
  type VerificationToken,
  type InsertVerificationToken,
  type Verification,
  type InsertVerification,
  type UpdateVerification
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Verification token methods
  createVerificationToken(token: InsertVerificationToken): Promise<VerificationToken>;
  getVerificationToken(token: string): Promise<VerificationToken | undefined>;
  markTokenAsUsed(tokenId: string): Promise<void>;
  
  // Verification methods
  createVerification(verification: InsertVerification): Promise<Verification>;
  getVerification(id: string): Promise<Verification | undefined>;
  getVerificationByToken(tokenId: string): Promise<Verification | undefined>;
  updateVerification(id: string, updates: UpdateVerification): Promise<Verification>;
  getVerificationsByAgent(agentId: string): Promise<Verification[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createVerificationToken(token: InsertVerificationToken): Promise<VerificationToken> {
    const [verificationToken] = await db
      .insert(verificationTokens)
      .values(token)
      .returning();
    return verificationToken;
  }

  async getVerificationToken(token: string): Promise<VerificationToken | undefined> {
    const [verificationToken] = await db
      .select()
      .from(verificationTokens)
      .where(and(
        eq(verificationTokens.token, token),
        eq(verificationTokens.isUsed, false)
      ));
    return verificationToken || undefined;
  }

  async markTokenAsUsed(tokenId: string): Promise<void> {
    await db
      .update(verificationTokens)
      .set({ isUsed: true })
      .where(eq(verificationTokens.id, tokenId));
  }

  async createVerification(verification: InsertVerification): Promise<Verification> {
    const [newVerification] = await db
      .insert(verifications)
      .values(verification)
      .returning();
    return newVerification;
  }

  async getVerification(id: string): Promise<Verification | undefined> {
    const [verification] = await db
      .select()
      .from(verifications)
      .where(eq(verifications.id, id));
    return verification || undefined;
  }

  async getVerificationByToken(tokenId: string): Promise<Verification | undefined> {
    const [verification] = await db
      .select()
      .from(verifications)
      .where(eq(verifications.tokenId, tokenId));
    return verification || undefined;
  }

  async updateVerification(id: string, updates: UpdateVerification): Promise<Verification> {
    const [verification] = await db
      .update(verifications)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(verifications.id, id))
      .returning();
    return verification;
  }

  async getVerificationsByAgent(agentId: string): Promise<Verification[]> {
    return await db
      .select()
      .from(verifications)
      .where(eq(verifications.agentId, agentId));
  }
}

export const storage = new DatabaseStorage();
