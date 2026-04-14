import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";

export function registerRoutes(server: Server, app: Express) {
  // Prompts CRUD
  app.get("/api/prompts", (_req, res) => {
    res.json(storage.getPrompts());
  });

  app.get("/api/prompts/:id", (req, res) => {
    const prompt = storage.getPrompt(parseInt(req.params.id));
    if (!prompt) return res.status(404).json({ error: "Not found" });
    res.json(prompt);
  });

  app.post("/api/prompts", (req, res) => {
    const prompt = storage.createPrompt(req.body);
    res.status(201).json(prompt);
  });

  app.patch("/api/prompts/:id", (req, res) => {
    const updated = storage.updatePrompt(parseInt(req.params.id), req.body);
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  });

  // Versions
  app.get("/api/prompts/:id/versions", (req, res) => {
    res.json(storage.getVersions(parseInt(req.params.id)));
  });

  app.post("/api/prompts/:id/versions", (req, res) => {
    const version = storage.createVersion({
      ...req.body,
      promptId: parseInt(req.params.id),
    });
    res.status(201).json(version);
  });

  // Test runs
  app.get("/api/prompts/:id/runs", (req, res) => {
    res.json(storage.getTestRuns(parseInt(req.params.id)));
  });

  app.post("/api/prompts/:id/runs", (req, res) => {
    const run = storage.createTestRun({
      ...req.body,
      promptId: parseInt(req.params.id),
    });
    res.status(201).json(run);
  });

  // Flows
  app.get("/api/flows", (_req, res) => {
    res.json(storage.getFlows());
  });

  app.post("/api/flows", (req, res) => {
    const flow = storage.createFlow(req.body);
    res.status(201).json(flow);
  });

  app.patch("/api/flows/:id", (req, res) => {
    const updated = storage.updateFlow(parseInt(req.params.id), req.body);
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  });

  // Simulated publish endpoint
  app.post("/api/prompts/:id/publish", (req, res) => {
    const prompt = storage.getPrompt(parseInt(req.params.id));
    if (!prompt) return res.status(404).json({ error: "Not found" });

    res.json({
      success: true,
      endpoint: `https://api.aigovops.org/v1/prompts/${prompt.id}/execute`,
      apiKey: `agov_${Math.random().toString(36).substring(2, 15)}`,
      publishedAt: new Date().toISOString(),
    });
  });
}
