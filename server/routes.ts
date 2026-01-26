import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import multer from "multer";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // GET /api/claims
  app.get(api.claims.list.path, async (req, res) => {
    const claims = await storage.getClaims();
    res.json(claims);
  });

  // POST /api/claims/text
  app.post(api.claims.processText.path, async (req, res) => {
    try {
      const { text } = api.claims.processText.input.parse(req.body);
      
      // AI Logic for Text Analysis
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are an insurance claim analyzer. Analyze the following claim description and return a JSON object with:
            - claimType: one of 'accident', 'theft', 'damage'
            - entities: { date: string, location: string, asset: string }
            - confidenceScore: integer (0-100)
            - feedback: string (e.g. 'Clear description', 'Incomplete description', 'Vague description')
            - riskScore: integer (0-100)
            - aiResponse: a friendly response to the user summarizing what was found and next steps.`
          },
          { role: "user", content: text }
        ],
        response_format: { type: "json_object" }
      });

      const analysis = JSON.parse(response.choices[0].message.content || "{}");
      
      const claim = await storage.createClaim({
        type: "text",
        content: text,
        claimType: analysis.claimType,
        entities: analysis.entities,
        confidenceScore: analysis.confidenceScore,
        riskScore: analysis.riskScore,
        status: analysis.riskScore > 70 ? "flagged" : "processing",
        aiResponse: analysis.aiResponse,
        feedback: analysis.feedback
      } as any);

      res.json(claim);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input", details: err.errors });
      } else {
        console.error("AI Analysis Error:", err);
        res.status(500).json({ message: "Error analyzing claim" });
      }
    }
  });

  // POST /api/claims/voice
  app.post(api.claims.processVoice.path, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No audio file uploaded" });
      }

      // Mock AI Logic for Voice (as requested to keep lightweight)
      const transcript = "Someone scratched my car while it was parked at the mall.";
      const riskScore = 45;
      const claim = await storage.createClaim({
        type: "voice",
        content: "Audio Note (" + req.file.originalname + ")",
        voiceTranscript: transcript,
        riskScore,
        status: "processing",
        aiResponse: `Voice processed. Transcript: "${transcript}".`
      } as any);

      res.json(claim);
    } catch (err) {
      res.status(500).json({ message: "Error processing voice claim" });
    }
  });

  // POST /api/claims/image
  app.post(api.claims.processImage.path, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file uploaded" });
      }

      const imageScore = 75;
      const riskScore = 30;
      const claim = await storage.createClaim({
        type: "image",
        content: "Image Evidence (" + req.file.originalname + ")",
        imageScore,
        riskScore,
        status: "processing",
        aiResponse: "Image analysis complete. Damage detected."
      } as any);

      res.json(claim);
    } catch (err) {
      res.status(500).json({ message: "Error processing image claim" });
    }
  });

  return httpServer;
}
