import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import multer from "multer";
import { z } from "zod";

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
      
      // Mock AI Logic for Text
      // Simple keyword detection
      const lowerText = text.toLowerCase();
      let riskScore = 10;
      let status = "approved";
      let aiResponse = "Claim received. Low risk detected. Processing for approval.";

      if (lowerText.includes("crash") || lowerText.includes("accident")) {
        riskScore = 85;
        status = "flagged";
        aiResponse = "Claim flagged for high risk. Our team will review the details shortly.";
      } else if (lowerText.includes("stolen") || lowerText.includes("theft")) {
        riskScore = 60;
        status = "processing";
        aiResponse = "Theft claim initiated. Please provide a police report number.";
      }

      const claim = await storage.createClaim({
        type: "text",
        content: text,
        riskScore,
        status,
        aiResponse
      });

      res.json(claim);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input", details: err.errors });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // POST /api/claims/voice
  app.post(api.claims.processVoice.path, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No audio file uploaded" });
      }

      // Mock AI Logic for Voice
      // We simulate a transcript based on file size or random choice
      const mockTranscripts = [
        "I was driving on the highway and someone hit me from behind.",
        "My car won't start, I think the engine is flooded.",
        "Someone scratched my car while it was parked at the mall."
      ];
      const transcript = mockTranscripts[Math.floor(Math.random() * mockTranscripts.length)];
      
      const riskScore = Math.floor(Math.random() * 100);
      let status = "processing";
      let aiResponse = `Voice processed. Transcript: "${transcript}". Risk Score: ${riskScore}.`;

      if (riskScore > 80) {
        status = "flagged";
        aiResponse += " High risk detected, flagging for review.";
      } else {
        status = "approved";
        aiResponse += " Claim looks good.";
      }

      const claim = await storage.createClaim({
        type: "voice",
        content: "Audio Note (" + req.file.originalname + ")",
        voiceTranscript: transcript,
        riskScore,
        status,
        aiResponse
      });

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

      // Mock AI Logic for Image
      const imageScore = Math.floor(Math.random() * 100); // 0-100 damage score
      const riskScore = Math.floor(Math.random() * 100);
      
      let aiResponse = `Image analysis complete. Damage Score: ${imageScore}/100. Risk Score: ${riskScore}.`;
      
      let status = "processing";
      if (imageScore > 90) {
         aiResponse += " Total loss likely.";
         status = "flagged";
      } else if (riskScore < 20) {
         aiResponse += " Minor damage, auto-approval candidate.";
         status = "approved";
      }

      const claim = await storage.createClaim({
        type: "image",
        content: "Image Evidence (" + req.file.originalname + ")",
        imageScore,
        riskScore,
        status,
        aiResponse
      });

      res.json(claim);
    } catch (err) {
      res.status(500).json({ message: "Error processing image claim" });
    }
  });

  // Seed Data
  if ((await storage.getClaims()).length === 0) {
    await storage.createClaim({
      type: "text",
      content: "Welcome to ClaimBot AI! How can I help you today?",
      status: "system",
      aiResponse: "I am ready to process your insurance claims. You can send text, voice notes, or photos.",
      riskScore: 0,
    });
  }

  return httpServer;
}
