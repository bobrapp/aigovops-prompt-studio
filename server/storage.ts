import { prompts, promptVersions, testRuns, flows } from "@shared/schema";
import type { Prompt, InsertPrompt, PromptVersion, InsertVersion, TestRun, InsertTestRun, Flow, InsertFlow } from "@shared/schema";

export interface IStorage {
  getPrompts(): Prompt[];
  getPrompt(id: number): Prompt | undefined;
  createPrompt(prompt: InsertPrompt): Prompt;
  updatePrompt(id: number, updates: Partial<Prompt>): Prompt | undefined;
  getVersions(promptId: number): PromptVersion[];
  createVersion(version: InsertVersion): PromptVersion;
  getTestRuns(promptId: number): TestRun[];
  createTestRun(run: InsertTestRun): TestRun;
  getFlows(): Flow[];
  createFlow(flow: InsertFlow): Flow;
  updateFlow(id: number, updates: Partial<Flow>): Flow | undefined;
}

export class MemStorage implements IStorage {
  private prompts: Map<number, Prompt> = new Map();
  private versions: Map<number, PromptVersion> = new Map();
  private testRuns: Map<number, TestRun> = new Map();
  private flows: Map<number, Flow> = new Map();
  private nextId = { prompt: 1, version: 1, testRun: 1, flow: 1 };

  getPrompts(): Prompt[] {
    return [...this.prompts.values()];
  }

  getPrompt(id: number): Prompt | undefined {
    return this.prompts.get(id);
  }

  createPrompt(prompt: InsertPrompt): Prompt {
    const id = this.nextId.prompt++;
    const newPrompt: Prompt = { ...prompt, id } as Prompt;
    this.prompts.set(id, newPrompt);
    return newPrompt;
  }

  updatePrompt(id: number, updates: Partial<Prompt>): Prompt | undefined {
    const existing = this.prompts.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.prompts.set(id, updated);
    return updated;
  }

  getVersions(promptId: number): PromptVersion[] {
    return [...this.versions.values()].filter(v => v.promptId === promptId);
  }

  createVersion(version: InsertVersion): PromptVersion {
    const id = this.nextId.version++;
    const newVersion: PromptVersion = { ...version, id } as PromptVersion;
    this.versions.set(id, newVersion);
    return newVersion;
  }

  getTestRuns(promptId: number): TestRun[] {
    return [...this.testRuns.values()].filter(r => r.promptId === promptId);
  }

  createTestRun(run: InsertTestRun): TestRun {
    const id = this.nextId.testRun++;
    const newRun: TestRun = { ...run, id } as TestRun;
    this.testRuns.set(id, newRun);
    return newRun;
  }

  getFlows(): Flow[] {
    return [...this.flows.values()];
  }

  createFlow(flow: InsertFlow): Flow {
    const id = this.nextId.flow++;
    const newFlow: Flow = { ...flow, id } as Flow;
    this.flows.set(id, newFlow);
    return newFlow;
  }

  updateFlow(id: number, updates: Partial<Flow>): Flow | undefined {
    const existing = this.flows.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.flows.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
