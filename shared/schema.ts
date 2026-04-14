import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const prompts = sqliteTable("prompts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  currentContent: text("current_content").notNull().default(""),
  systemPrompt: text("system_prompt").notNull().default(""),
  model: text("model").notNull().default("gpt-4o"),
  temperature: text("temperature").notNull().default("0.7"),
  maxTokens: integer("max_tokens").notNull().default(2048),
  inputSchema: text("input_schema").notNull().default("{}"),
  outputSchema: text("output_schema").notNull().default("{}"),
  status: text("status").notNull().default("draft"),
  tags: text("tags").notNull().default("[]"),
});

export const promptVersions = sqliteTable("prompt_versions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  promptId: integer("prompt_id").notNull(),
  version: text("version").notNull(),
  content: text("content").notNull(),
  systemPrompt: text("system_prompt").notNull().default(""),
  message: text("message").notNull().default(""),
  author: text("author").notNull().default("user"),
  timestamp: text("timestamp").notNull(),
});

export const testRuns = sqliteTable("test_runs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  promptId: integer("prompt_id").notNull(),
  input: text("input").notNull(),
  output: text("output").notNull().default(""),
  model: text("model").notNull(),
  status: text("status").notNull().default("pending"),
  duration: integer("duration"),
  tokens: integer("tokens"),
  timestamp: text("timestamp").notNull(),
});

export const flows = sqliteTable("flows", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  nodes: text("nodes").notNull().default("[]"),
  edges: text("edges").notNull().default("[]"),
});

// Insert schemas
export const insertPromptSchema = createInsertSchema(prompts).omit({ id: true });
export const insertVersionSchema = createInsertSchema(promptVersions).omit({ id: true });
export const insertTestRunSchema = createInsertSchema(testRuns).omit({ id: true });
export const insertFlowSchema = createInsertSchema(flows).omit({ id: true });

// Types
export type Prompt = typeof prompts.$inferSelect;
export type InsertPrompt = z.infer<typeof insertPromptSchema>;
export type PromptVersion = typeof promptVersions.$inferSelect;
export type InsertVersion = z.infer<typeof insertVersionSchema>;
export type TestRun = typeof testRuns.$inferSelect;
export type InsertTestRun = z.infer<typeof insertTestRunSchema>;
export type Flow = typeof flows.$inferSelect;
export type InsertFlow = z.infer<typeof insertFlowSchema>;
