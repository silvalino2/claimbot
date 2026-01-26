import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const claims = pgTable("claims", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // 'text', 'voice', 'image'
  claimType: text("claim_type"), // 'accident', 'theft', 'damage'
  entities: jsonb("entities").$type<{ date?: string; location?: string; asset?: string }>(),
  content: text("content").notNull(), 
  voiceTranscript: text("voice_transcript"),
  imageScore: integer("image_score"),
  riskScore: integer("risk_score"),
  confidenceScore: integer("confidence_score"), // Text confidence 0-100
  status: text("status").notNull().default("received"), 
  aiResponse: text("ai_response"), 
  feedback: text("feedback"), // "Clear description" etc.
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertClaimSchema = createInsertSchema(claims).omit({ 
  id: true, 
  createdAt: true,
  voiceTranscript: true, 
  imageScore: true, 
  riskScore: true, 
  confidenceScore: true,
  status: true,
  aiResponse: true,
  claimType: true,
  entities: true,
  feedback: true
});

export type Claim = typeof claims.$inferSelect;
export type InsertClaim = z.infer<typeof insertClaimSchema>;
