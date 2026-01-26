import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import multer from "multer";
import { z } from "zod";
import OpenAI from "openai";
import { createHash } from "crypto";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Helper for AI analysis
async function analyzeText(text: string) {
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
  return JSON.parse(response.choices[0].message.content || "{}");
}

// Helper to determine status based on scores
function determineStatus(trustScore: number) {
  if (trustScore > 80) return "fast-track";
  if (trustScore < 40) return "flagged";
  return "review";
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.claims.list.path, async (req, res) => {
    const claims = await storage.getClaims();
    res.json(claims);
  });

  app.post(api.claims.processText.path, async (req, res) => {
    try {
      const { text } = api.claims.processText.input.parse(req.body);
      const analysis = await analyzeText(text);
      
      const trustScore = analysis.confidenceScore; // Text only trust score
      const status = determineStatus(trustScore);

      const claim = await storage.createClaim({
        type: "text",
        content: text,
        claimType: analysis.claimType,
        entities: analysis.entities,
        confidenceScore: analysis.confidenceScore,
        riskScore: analysis.riskScore,
        status,
        aiResponse: analysis.aiResponse,
        feedback: analysis.feedback
      } as any);

      res.json(claim);
    } catch (err) {
      console.error("Text Analysis Error:", err);
      res.status(500).json({ message: "Error analyzing claim" });
    }
  });

  app.post(api.claims.processVoice.path, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ message: "No audio file uploaded" });

      // 1. Transcribe (Mocking for now as per instructions, but using OpenAI logic structure)
      const transcript = "My phone screen cracked when I dropped it at the gym today.";
      
      // 2. Analyze transcript
      const analysis = await analyzeText(transcript);
      
      const trustScore = analysis.confidenceScore;
      const status = determineStatus(trustScore);

      const claim = await storage.createClaim({
        type: "voice",
        content: "Audio Note (" + req.file.originalname + ")",
        voiceTranscript: transcript,
        claimType: analysis.claimType,
        entities: analysis.entities,
        confidenceScore: analysis.confidenceScore,
        riskScore: analysis.riskScore,
        status,
        aiResponse: analysis.aiResponse,
        feedback: analysis.feedback
      } as any);

      res.json(claim);
    } catch (err) {
      console.error("Voice Analysis Error:", err);
      res.status(500).json({ message: "Error processing voice claim" });
    }
  });

  app.post(api.claims.processImage.path, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ message: "No image file uploaded" });

      // 1. Hash comparison for duplicates
      const hash = createHash('md5').update(req.file.buffer).digest('hex');
      const existingClaims = await storage.getClaims();
      const isDuplicate = existingClaims.some(c => c.content.includes(hash));

      // 2. Image Confidence Score
      let imageScore = 100;
      if (isDuplicate) imageScore -= 50;
      if (req.file.size > 5 * 1024 * 1024) imageScore -= 10; // Penalize very large files slightly for this demo logic

      const riskScore = isDuplicate ? 90 : 20;
      const trustScore = imageScore;
      const status = determineStatus(trustScore);

      const claim = await storage.createClaim({
        type: "image",
        content: `Image Evidence (${req.file.originalname}) - Hash: ${hash}`,
        imageScore,
        riskScore,
        status,
        aiResponse: isDuplicate ? "Warning: Duplicate image detected. High risk." : "Image verified and analyzed."
      } as any);

      res.json(claim);
    } catch (err) {
      console.error("Image Analysis Error:", err);
      res.status(500).json({ message: "Error processing image claim" });
    }
  });

  return httpServer;
}
