import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { insertPromptSchema, insertVersionSchema, insertTestRunSchema, insertFlowSchema } from "@shared/schema";
import { z } from "zod";

// Sanitize string inputs — strip potential XSS vectors
function sanitizeString(value: string): string {
  return value
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, "");
}

// Safely parse integer param with bounds
function safeParseId(raw: string): number | null {
  const id = parseInt(raw, 10);
  if (Number.isNaN(id) || id < 0 || id > Number.MAX_SAFE_INTEGER) return null;
  return id;
}

export function registerRoutes(server: Server, app: Express) {
  // Prompts CRUD
  app.get("/api/prompts", (_req, res) => {
    res.json(storage.getPrompts());
  });

  app.get("/api/prompts/:id", (req, res) => {
    const id = safeParseId(req.params.id);
    if (id === null) return res.status(400).json({ error: "Invalid ID" });
    const prompt = storage.getPrompt(id);
    if (!prompt) return res.status(404).json({ error: "Not found" });
    res.json(prompt);
  });

  app.post("/api/prompts", (req, res) => {
    const result = insertPromptSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: "Validation failed", details: result.error.issues });
    }
    const prompt = storage.createPrompt(result.data);
    res.status(201).json(prompt);
  });

  app.patch("/api/prompts/:id", (req, res) => {
    const id = safeParseId(req.params.id);
    if (id === null) return res.status(400).json({ error: "Invalid ID" });

    // Validate partial update — allow only known fields
    const allowedFields = [
      "name", "description", "currentContent", "systemPrompt",
      "model", "temperature", "maxTokens", "inputSchema",
      "outputSchema", "status", "tags"
    ];
    const updates: Record<string, unknown> = {};
    for (const key of allowedFields) {
      if (key in req.body) {
        updates[key] = req.body[key];
      }
    }

    const updated = storage.updatePrompt(id, updates);
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  });

  // Versions
  app.get("/api/prompts/:id/versions", (req, res) => {
    const id = safeParseId(req.params.id);
    if (id === null) return res.status(400).json({ error: "Invalid ID" });
    res.json(storage.getVersions(id));
  });

  app.post("/api/prompts/:id/versions", (req, res) => {
    const id = safeParseId(req.params.id);
    if (id === null) return res.status(400).json({ error: "Invalid ID" });

    const result = insertVersionSchema.safeParse({
      ...req.body,
      promptId: id,
    });
    if (!result.success) {
      return res.status(400).json({ error: "Validation failed", details: result.error.issues });
    }
    const version = storage.createVersion(result.data);
    res.status(201).json(version);
  });

  // Test runs
  app.get("/api/prompts/:id/runs", (req, res) => {
    const id = safeParseId(req.params.id);
    if (id === null) return res.status(400).json({ error: "Invalid ID" });
    res.json(storage.getTestRuns(id));
  });

  app.post("/api/prompts/:id/runs", (req, res) => {
    const id = safeParseId(req.params.id);
    if (id === null) return res.status(400).json({ error: "Invalid ID" });

    const result = insertTestRunSchema.safeParse({
      ...req.body,
      promptId: id,
    });
    if (!result.success) {
      return res.status(400).json({ error: "Validation failed", details: result.error.issues });
    }
    const run = storage.createTestRun(result.data);
    res.status(201).json(run);
  });

  // Flows
  app.get("/api/flows", (_req, res) => {
    res.json(storage.getFlows());
  });

  app.post("/api/flows", (req, res) => {
    const result = insertFlowSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: "Validation failed", details: result.error.issues });
    }
    const flow = storage.createFlow(result.data);
    res.status(201).json(flow);
  });

  app.patch("/api/flows/:id", (req, res) => {
    const id = safeParseId(req.params.id);
    if (id === null) return res.status(400).json({ error: "Invalid ID" });

    const allowedFields = ["name", "description", "nodes", "edges"];
    const updates: Record<string, unknown> = {};
    for (const key of allowedFields) {
      if (key in req.body) {
        updates[key] = req.body[key];
      }
    }

    const updated = storage.updateFlow(id, updates);
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  });

  // Simulated publish endpoint
  app.post("/api/prompts/:id/publish", (req, res) => {
    const id = safeParseId(req.params.id);
    if (id === null) return res.status(400).json({ error: "Invalid ID" });

    const prompt = storage.getPrompt(id);
    if (!prompt) return res.status(404).json({ error: "Not found" });

    res.json({
      success: true,
      endpoint: `https://api.aigovops.org/v1/prompts/${prompt.id}/execute`,
      apiKey: `agov_${Math.random().toString(36).substring(2, 15)}`,
      publishedAt: new Date().toISOString(),
    });
  });
}
