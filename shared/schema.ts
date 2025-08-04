import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const verificationTokens = pgTable("verification_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  token: text("token").notNull().unique(),
  agentId: text("agent_id").notNull(),
  customerEmail: text("customer_email"),
  customerPhone: text("customer_phone"),
  isUsed: boolean("is_used").default(false),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const verifications = pgTable("verifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tokenId: text("token_id").notNull().references(() => verificationTokens.id),
  agentId: text("agent_id").notNull(),
  selfieUrl: text("selfie_url"),
  residenceUrl: text("residence_url"),
  utilityUrl: text("utility_bill_url"),
  meterNumber: text("meter_number"),
  geocode: jsonb("geocode").$type<{ lat: number; lng: number }>(),
  verificationResult: boolean("verification_result"),
  chotaResponse: jsonb("chota_response"),
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  ndprConsent: boolean("ndpr_consent").default(false),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertVerificationTokenSchema = createInsertSchema(verificationTokens).omit({
  id: true,
  createdAt: true,
});

export const insertVerificationSchema = createInsertSchema(verifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateVerificationSchema = createInsertSchema(verifications).partial().omit({
  id: true,
  tokenId: true,
  agentId: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type VerificationToken = typeof verificationTokens.$inferSelect;
export type InsertVerificationToken = z.infer<typeof insertVerificationTokenSchema>;
export type Verification = typeof verifications.$inferSelect;
export type InsertVerification = z.infer<typeof insertVerificationSchema>;
export type UpdateVerification = z.infer<typeof updateVerificationSchema>;
