import { useState, useCallback } from "react";
import type { Prompt, PromptVersion, TestRun, Flow } from "@shared/schema";

// Seed data for demo
const SEED_PROMPTS: Prompt[] = [
  {
    id: 1,
    name: "Policy Compliance Check",
    description: "Validates AI model outputs against governance policies",
    currentContent: `You are a compliance officer reviewing AI-generated content.\n\nGiven the following AI output and policy framework, determine if the output meets all compliance requirements.\n\n## Input Variables\n- {{ai_output}}: The AI-generated content to review\n- {{policy_framework}}: The applicable governance policy\n- {{risk_level}}: Current risk classification (low/medium/high/critical)\n\n## Instructions\n1. Analyze the output against each policy requirement\n2. Flag any violations or potential risks\n3. Provide a compliance score (0-100)\n4. List specific remediation steps if needed\n\n## Output Format\nReturn a JSON object with:\n- compliant: boolean\n- score: number\n- violations: string[]\n- recommendations: string[]`,
    systemPrompt: "You are an AI governance compliance expert. Be thorough and precise.",
    model: "gpt-4o",
    temperature: "0.3",
    maxTokens: 2048,
    inputSchema: JSON.stringify({
      type: "object",
      properties: {
        ai_output: { type: "string", description: "AI-generated content" },
        policy_framework: { type: "string", description: "Governance policy" },
        risk_level: { type: "string", enum: ["low", "medium", "high", "critical"] }
      },
      required: ["ai_output", "policy_framework"]
    }, null, 2),
    outputSchema: JSON.stringify({
      type: "object",
      properties: {
        compliant: { type: "boolean" },
        score: { type: "number", minimum: 0, maximum: 100 },
        violations: { type: "array", items: { type: "string" } },
        recommendations: { type: "array", items: { type: "string" } }
      },
      required: ["compliant", "score"]
    }, null, 2),
    status: "published",
    tags: JSON.stringify(["compliance", "governance", "audit"]),
  },
  {
    id: 2,
    name: "Risk Assessment Generator",
    description: "Generates risk assessments for AI deployments",
    currentContent: `Analyze the following AI system deployment and generate a comprehensive risk assessment.\n\n## Input Variables\n- {{system_name}}: Name of the AI system\n- {{deployment_context}}: Where and how the system is deployed\n- {{data_types}}: Types of data processed\n- {{affected_populations}}: Groups affected by the system\n\n## Assessment Framework\nEvaluate across these dimensions:\n1. **Bias & Fairness** - Potential for discriminatory outcomes\n2. **Privacy** - Data protection and consent issues\n3. **Transparency** - Explainability of decisions\n4. **Safety** - Potential for harm\n5. **Accountability** - Clear ownership and oversight\n\nFor each dimension, provide:\n- Risk level (1-5)\n- Description of specific risks\n- Mitigation strategies`,
    systemPrompt: "You are an AI risk assessment specialist. Be thorough and objective.",
    model: "gpt-4o",
    temperature: "0.5",
    maxTokens: 4096,
    inputSchema: JSON.stringify({
      type: "object",
      properties: {
        system_name: { type: "string" },
        deployment_context: { type: "string" },
        data_types: { type: "array", items: { type: "string" } },
        affected_populations: { type: "array", items: { type: "string" } }
      },
      required: ["system_name", "deployment_context"]
    }, null, 2),
    outputSchema: JSON.stringify({
      type: "object",
      properties: {
        overall_risk: { type: "string", enum: ["low", "medium", "high", "critical"] },
        dimensions: { type: "array" },
        summary: { type: "string" }
      }
    }, null, 2),
    status: "draft",
    tags: JSON.stringify(["risk", "assessment", "deployment"]),
  },
  {
    id: 3,
    name: "Audit Trail Summarizer",
    description: "Summarizes AI decision audit trails for stakeholder review",
    currentContent: `Review the provided audit trail data and generate a human-readable summary.\n\n## Input Variables\n- {{audit_log}}: Raw audit trail data (JSON)\n- {{time_period}}: Period covered\n- {{focus_area}}: Specific area to highlight\n\n## Summary Requirements\n1. Executive overview (2-3 sentences)\n2. Key decisions made during the period\n3. Any anomalies or exceptions flagged\n4. Compliance status overview\n5. Recommended follow-up actions`,
    systemPrompt: "You summarize technical audit data for non-technical stakeholders.",
    model: "gpt-4o-mini",
    temperature: "0.4",
    maxTokens: 2048,
    inputSchema: JSON.stringify({
      type: "object",
      properties: {
        audit_log: { type: "string" },
        time_period: { type: "string" },
        focus_area: { type: "string" }
      },
      required: ["audit_log"]
    }, null, 2),
    outputSchema: "{}",
    status: "draft",
    tags: JSON.stringify(["audit", "summary", "reporting"]),
  },
];

const SEED_VERSIONS: PromptVersion[] = [
  { id: 1, promptId: 1, version: "v1.0.0", content: "Initial compliance check prompt with basic structure.", systemPrompt: "", message: "Initial version", author: "bob", timestamp: "2026-04-10T08:00:00Z" },
  { id: 2, promptId: 1, version: "v1.1.0", content: "Added risk_level input variable and scoring.", systemPrompt: "You are an AI governance compliance expert.", message: "Added risk classification", author: "bob", timestamp: "2026-04-11T14:30:00Z" },
  { id: 3, promptId: 1, version: "v1.2.0", content: SEED_PROMPTS[0].currentContent, systemPrompt: SEED_PROMPTS[0].systemPrompt, message: "Refined output format to JSON", author: "bob", timestamp: "2026-04-12T10:15:00Z" },
  { id: 4, promptId: 2, version: "v1.0.0", content: SEED_PROMPTS[1].currentContent, systemPrompt: SEED_PROMPTS[1].systemPrompt, message: "Initial risk assessment prompt", author: "bob", timestamp: "2026-04-13T09:00:00Z" },
];

const SEED_TEST_RUNS: TestRun[] = [
  { id: 1, promptId: 1, input: '{"ai_output": "The loan was denied based on zip code analysis.", "policy_framework": "Fair Lending Act", "risk_level": "high"}', output: '{"compliant": false, "score": 35, "violations": ["Potential geographic discrimination", "Missing individual assessment"], "recommendations": ["Remove zip code as a decision factor", "Implement individual credit analysis"]}', model: "gpt-4o", status: "completed", duration: 2340, tokens: 847, timestamp: "2026-04-12T10:20:00Z" },
  { id: 2, promptId: 1, input: '{"ai_output": "Based on your credit history and income verification, your application has been approved.", "policy_framework": "Fair Lending Act", "risk_level": "low"}', output: '{"compliant": true, "score": 92, "violations": [], "recommendations": ["Consider adding explainability details"]}', model: "gpt-4o", status: "completed", duration: 1890, tokens: 623, timestamp: "2026-04-12T10:25:00Z" },
];

const SEED_FLOWS: Flow[] = [
  {
    id: 1,
    name: "Compliance Pipeline",
    description: "End-to-end AI output compliance verification flow",
    nodes: JSON.stringify([
      { id: "n1", type: "input", label: "AI Output", x: 50, y: 100, config: {} },
      { id: "n2", type: "prompt", label: "Policy Check", x: 280, y: 100, config: { promptId: 1 } },
      { id: "n3", type: "condition", label: "Compliant?", x: 510, y: 100, config: { field: "compliant" } },
      { id: "n4", type: "prompt", label: "Risk Assessment", x: 740, y: 40, config: { promptId: 2 } },
      { id: "n5", type: "output", label: "Approved", x: 740, y: 180, config: {} },
    ]),
    edges: JSON.stringify([
      { from: "n1", to: "n2" },
      { from: "n2", to: "n3" },
      { from: "n3", to: "n4", label: "No" },
      { from: "n3", to: "n5", label: "Yes" },
    ]),
  },
];

export function useAppStore() {
  const [prompts, setPrompts] = useState<Prompt[]>(SEED_PROMPTS);
  const [versions, setVersions] = useState<PromptVersion[]>(SEED_VERSIONS);
  const [testRuns, setTestRuns] = useState<TestRun[]>(SEED_TEST_RUNS);
  const [flows, setFlows] = useState<Flow[]>(SEED_FLOWS);
  const [activePromptId, setActivePromptId] = useState<number>(1);
  const [activeView, setActiveView] = useState<string>("editor");

  const activePrompt = prompts.find((p) => p.id === activePromptId) || prompts[0];
  const promptVersions = versions.filter((v) => v.promptId === activePromptId);
  const promptTestRuns = testRuns.filter((t) => t.promptId === activePromptId);

  const updatePrompt = useCallback((id: number, updates: Partial<Prompt>) => {
    setPrompts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  }, []);

  const addVersion = useCallback((version: Omit<PromptVersion, "id">) => {
    setVersions((prev) => [...prev, { ...version, id: prev.length + 1 }]);
  }, []);

  const addTestRun = useCallback((run: Omit<TestRun, "id">) => {
    setTestRuns((prev) => [...prev, { ...run, id: prev.length + 1 }]);
  }, []);

  const addPrompt = useCallback((prompt: Omit<Prompt, "id">) => {
    setPrompts((prev) => {
      const newPrompt = { ...prompt, id: Math.max(...prev.map((p) => p.id)) + 1 };
      return [...prev, newPrompt];
    });
  }, []);

  const updateFlow = useCallback((id: number, updates: Partial<Flow>) => {
    setFlows((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates } : f)));
  }, []);

  return {
    prompts, activePrompt, activePromptId, setActivePromptId,
    activeView, setActiveView,
    promptVersions, promptTestRuns,
    updatePrompt, addVersion, addTestRun, addPrompt,
    flows, updateFlow,
    testRuns, versions,
  };
}
