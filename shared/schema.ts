import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const claims = pgTable("claims", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // 'text', 'voice', 'image'
  content: text("content").notNull(), // The text message or file URL/path
  voiceTranscript: text("voice_transcript"),
  imageScore: integer("image_score"),
  riskScore: integer("risk_score"),
  status: text("status").notNull().default("received"), // 'received', 'analyzed', 'flagged', 'approved'
  aiResponse: text("ai_response"), // The bot's reply text
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertClaimSchema = createInsertSchema(claims).omit({ 
  id: true, 
  createdAt: true,
  voiceTranscript: true, 
  imageScore: true, 
  riskScore: true, 
  status: true,
  aiResponse: true 
});

export type Claim = typeof claims.$inferSelect;
export type InsertClaim = z.infer<typeof insertClaimSchema>;
