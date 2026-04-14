import { useState, useCallback } from "react";
import type { Prompt, PromptVersion } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  ChevronRight, ChevronLeft, CheckCircle2, Info, FileText,
  MessageSquare, Cpu, Thermometer, Hash, Shield, Braces,
  Rocket, GitCommit, Sparkles
} from "lucide-react";

interface WizardUIProps {
  prompt: Prompt;
  onUpdate: (id: number, updates: Partial<Prompt>) => void;
  onCommit: (version: Omit<PromptVersion, "id">) => void;
  onAddPrompt: (prompt: Omit<Prompt, "id">) => void;
  versions: PromptVersion[];
  onAuditEntry: (action: string, detail: string) => void;
}

interface WizardStep {
  id: string;
  title: string;
  description: string;
  reason: string;
  icon: typeof FileText;
}

const WIZARD_STEPS: WizardStep[] = [
  {
    id: "name",
    title: "Prompt Name & Description",
    description: "Give your prompt a clear, descriptive name and purpose statement.",
    reason: "AI governance requires clear identification and documentation of every prompt in your system. A well-named prompt enables audit trails, team collaboration, and compliance tracking. NIST AI RMF recommends maintaining an inventory of all AI components including prompts.",
    icon: FileText,
  },
  {
    id: "system",
    title: "System Prompt",
    description: "Define the AI's role, behavior boundaries, and operating constraints.",
    reason: "The system prompt establishes the AI's persona, safety guardrails, and operational boundaries. Under AI governance frameworks (EU AI Act, NIST AI RMF), you must define and document behavioral constraints before deployment. This is your first line of defense against harmful outputs.",
    icon: Shield,
  },
  {
    id: "user_prompt",
    title: "User Prompt Template",
    description: "Write the main prompt template with variable placeholders using {{variable}} syntax.",
    reason: "A structured prompt template with defined variables ensures reproducible, testable AI interactions. Policy-as-code principles require that prompts be parameterized so they can be version-controlled, tested against different inputs, and audited. Use {{variable_name}} syntax to define injection points.",
    icon: MessageSquare,
  },
  {
    id: "model",
    title: "Model Selection",
    description: "Choose the AI model that will execute this prompt.",
    reason: "Different models have different capabilities, costs, latency, and risk profiles. AI governance requires documenting which model is used for each task — this affects bias assessments, data processing agreements, and compliance with regulations like the EU AI Act which requires transparency about AI systems used.",
    icon: Cpu,
  },
  {
    id: "temperature",
    title: "Temperature & Tokens",
    description: "Set the creativity level and maximum output length.",
    reason: "Temperature controls output randomness: lower values (0.1-0.3) produce consistent, deterministic outputs ideal for compliance and audit tasks; higher values (0.7-1.0) allow creativity for brainstorming. Max tokens caps output length and cost. Governance best practices require documenting these parameters for reproducibility.",
    icon: Thermometer,
  },
  {
    id: "schemas",
    title: "Input & Output Schemas",
    description: "Define JSON schemas for type-safe inputs and structured outputs.",
    reason: "Type checking via JSON schemas ensures data quality and validates both inputs and outputs at runtime. This is a cornerstone of governance-as-code: machine-readable contracts that can be automatically enforced. The AiGovOps Foundation recommends schema validation as a key operational compliance control.",
    icon: Braces,
  },
  {
    id: "review",
    title: "Review & Commit",
    description: "Review all settings and commit your prompt as a versioned artifact.",
    reason: "Version control creates an immutable audit trail of every change. Like Git for code, prompt versioning enables rollback, diff comparison, and accountability. This is essential for demonstrating compliance during audits and for maintaining the integrity of your AI governance posture.",
    icon: Rocket,
  },
];

function InfoBox({ text }: { text: string }) {
  return (
    <div className="flex gap-3 p-4 rounded-lg bg-primary/5 border border-primary/10">
      <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
      <p className="text-[12px] text-foreground/80 leading-relaxed">{text}</p>
    </div>
  );
}

export function WizardUI({ prompt, onUpdate, onCommit, onAddPrompt, versions, onAuditEntry }: WizardUIProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isNewPrompt, setIsNewPrompt] = useState(false);
  const [wizardData, setWizardData] = useState({
    name: "",
    description: "",
    systemPrompt: "",
    currentContent: "",
    model: "gpt-4o",
    temperature: "0.7",
    maxTokens: 2048,
    inputSchema: "{}",
    outputSchema: "{}",
    commitMsg: "",
  });
  const [mode, setMode] = useState<"choose" | "edit" | "new">("choose");

  const step = WIZARD_STEPS[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep === WIZARD_STEPS.length - 1;

  const startEditExisting = useCallback(() => {
    setWizardData({
      name: prompt.name,
      description: prompt.description,
      systemPrompt: prompt.systemPrompt,
      currentContent: prompt.currentContent,
      model: prompt.model,
      temperature: prompt.temperature,
      maxTokens: prompt.maxTokens,
      inputSchema: prompt.inputSchema,
      outputSchema: prompt.outputSchema,
      commitMsg: "",
    });
    setIsNewPrompt(false);
    setMode("edit");
    setCurrentStep(0);
  }, [prompt]);

  const startNew = useCallback(() => {
    setWizardData({
      name: "",
      description: "",
      systemPrompt: "",
      currentContent: "# Enter your prompt here\n\nUse {{variable}} syntax for input variables.",
      model: "gpt-4o",
      temperature: "0.7",
      maxTokens: 2048,
      inputSchema: "{}",
      outputSchema: "{}",
      commitMsg: "",
    });
    setIsNewPrompt(true);
    setMode("new");
    setCurrentStep(0);
  }, []);

  const handleFinish = useCallback(() => {
    if (isNewPrompt) {
      onAddPrompt({
        name: wizardData.name || "Untitled Prompt",
        description: wizardData.description,
        currentContent: wizardData.currentContent,
        systemPrompt: wizardData.systemPrompt,
        model: wizardData.model,
        temperature: wizardData.temperature,
        maxTokens: wizardData.maxTokens,
        inputSchema: wizardData.inputSchema,
        outputSchema: wizardData.outputSchema,
        status: "draft",
        tags: "[]",
      });
      onAuditEntry("prompt_created", `Created "${wizardData.name}" via wizard`);
    } else {
      onUpdate(prompt.id, {
        name: wizardData.name,
        description: wizardData.description,
        currentContent: wizardData.currentContent,
        systemPrompt: wizardData.systemPrompt,
        model: wizardData.model,
        temperature: wizardData.temperature,
        maxTokens: wizardData.maxTokens,
        inputSchema: wizardData.inputSchema,
        outputSchema: wizardData.outputSchema,
      });
      if (wizardData.commitMsg.trim()) {
        const latestVersion = versions.length > 0 ? versions[versions.length - 1] : null;
        const nextVersion = latestVersion
          ? `v${(parseFloat(latestVersion.version.replace("v", "")) + 0.1).toFixed(1)}.0`
          : "v1.0.0";
        onCommit({
          promptId: prompt.id,
          version: nextVersion,
          content: wizardData.currentContent,
          systemPrompt: wizardData.systemPrompt,
          message: wizardData.commitMsg,
          author: "bob",
          timestamp: new Date().toISOString(),
        });
        onAuditEntry("version_committed", `${nextVersion}: ${wizardData.commitMsg}`);
      }
      onAuditEntry("wizard_completed", `Updated "${wizardData.name}" via wizard`);
    }
    setMode("choose");
    setCurrentStep(0);
  }, [wizardData, isNewPrompt, prompt, versions, onUpdate, onCommit, onAddPrompt, onAuditEntry]);

  const updateField = useCallback((field: string, value: string | number) => {
    setWizardData((prev) => ({ ...prev, [field]: value }));
  }, []);

  // Choose mode landing
  if (mode === "choose") {
    return (
      <div className="flex-1 flex items-center justify-center p-6" data-testid="wizard-ui">
        <div className="w-full max-w-lg space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-primary" />
            </div>
            <h2 className="text-lg font-semibold">Prompt Creation Wizard</h2>
            <p className="text-[13px] text-muted-foreground leading-relaxed max-w-sm mx-auto">
              Step-by-step guided prompt creation with AI governance best practices explained at every step.
            </p>
          </div>
          <div className="grid gap-3">
            <Card
              className="p-4 cursor-pointer hover:bg-muted/30 transition-colors border-2 border-transparent hover:border-primary/20"
              onClick={startEditExisting}
              data-testid="btn-wizard-edit"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">Edit Current Prompt</p>
                  <p className="text-[12px] text-muted-foreground">
                    Walk through "{prompt.name}" step by step with governance guidance
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
              </div>
            </Card>
            <Card
              className="p-4 cursor-pointer hover:bg-muted/30 transition-colors border-2 border-transparent hover:border-primary/20"
              onClick={startNew}
              data-testid="btn-wizard-new"
            >
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <div>
                  <p className="text-sm font-medium">Create New Prompt</p>
                  <p className="text-[12px] text-muted-foreground">
                    Start from scratch with guided governance-compliant prompt building
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" data-testid="wizard-ui">
      {/* Header with step progress */}
      <div className="px-5 py-3 border-b border-border bg-card/50">
        <div className="flex items-center gap-3 mb-3">
          <step.icon className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold">{step.title}</h2>
          <Badge variant="secondary" className="text-[10px] ml-auto">
            Step {currentStep + 1} of {WIZARD_STEPS.length}
          </Badge>
        </div>
        {/* Step indicators */}
        <div className="flex gap-1">
          {WIZARD_STEPS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setCurrentStep(i)}
              className={`flex-1 h-1.5 rounded-full transition-colors ${
                i < currentStep ? "bg-emerald-500" : i === currentStep ? "bg-primary" : "bg-border"
              }`}
              data-testid={`wizard-step-indicator-${i}`}
            />
          ))}
        </div>
      </div>

      <ScrollArea className="flex-1 custom-scrollbar">
        <div className="max-w-2xl mx-auto p-6 space-y-6">
          {/* Description */}
          <p className="text-[13px] text-muted-foreground">{step.description}</p>

          {/* Governance reason */}
          <InfoBox text={step.reason} />

          <Separator />

          {/* Step content */}
          {currentStep === 0 && (
            <div className="space-y-4">
              <div>
                <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">
                  Prompt Name
                </label>
                <Input
                  placeholder="e.g., Policy Compliance Check"
                  value={wizardData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className="h-10"
                  data-testid="wizard-input-name"
                />
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">
                  Description
                </label>
                <Textarea
                  placeholder="What does this prompt do? Who uses it and when?"
                  value={wizardData.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  className="min-h-[80px] text-[13px]"
                  data-testid="wizard-input-description"
                />
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-4">
              <div>
                <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">
                  System Prompt
                </label>
                <Textarea
                  placeholder="Define the AI's role, constraints, and behavioral guidelines..."
                  value={wizardData.systemPrompt}
                  onChange={(e) => updateField("systemPrompt", e.target.value)}
                  className="min-h-[160px] text-[13px] font-mono"
                  data-testid="wizard-input-system"
                />
                <p className="text-[11px] text-muted-foreground mt-1.5">
                  Example: "You are a compliance officer. Never make up regulations. Always cite specific policy sections."
                </p>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <div>
                <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">
                  User Prompt Template
                </label>
                <Textarea
                  placeholder={"Analyze the following content for compliance:\n\n## Input Variables\n- {{content}}: The content to review\n- {{policy}}: Applicable policy\n\n## Instructions\n1. Check against each requirement\n2. Score compliance 0-100"}
                  value={wizardData.currentContent}
                  onChange={(e) => updateField("currentContent", e.target.value)}
                  className="min-h-[240px] text-[13px] font-mono leading-relaxed"
                  data-testid="wizard-input-content"
                />
                <p className="text-[11px] text-muted-foreground mt-1.5">
                  Use {"{{variable_name}}"} to create input parameters. These become type-checked fields.
                </p>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <div>
                <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">
                  AI Model
                </label>
                <Select
                  value={wizardData.model}
                  onValueChange={(v) => updateField("model", v)}
                >
                  <SelectTrigger className="h-10" data-testid="wizard-select-model">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-4o">GPT-4o — Best overall quality</SelectItem>
                    <SelectItem value="gpt-4o-mini">GPT-4o Mini — Fast and cost-effective</SelectItem>
                    <SelectItem value="gpt-4-turbo">GPT-4 Turbo — High capability</SelectItem>
                    <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo — Budget option</SelectItem>
                    <SelectItem value="claude-3.5-sonnet">Claude 3.5 Sonnet — Strong reasoning</SelectItem>
                    <SelectItem value="claude-3-opus">Claude 3 Opus — Maximum capability</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Card className="p-3 bg-muted/30">
                <p className="text-[12px] text-muted-foreground leading-relaxed">
                  <strong>Governance tip:</strong> For compliance and audit tasks, use the most capable model available (GPT-4o, Claude 3 Opus). For high-volume, lower-risk tasks, cost-effective models like GPT-4o Mini are appropriate. Document your model selection rationale.
                </p>
              </Card>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <div>
                <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">
                  Temperature (0.0 - 2.0)
                </label>
                <Input
                  type="number"
                  min="0"
                  max="2"
                  step="0.1"
                  value={wizardData.temperature}
                  onChange={(e) => updateField("temperature", e.target.value)}
                  className="h-10"
                  data-testid="wizard-input-temperature"
                />
                <div className="flex justify-between mt-2 text-[11px] text-muted-foreground">
                  <span>0.0 — Deterministic</span>
                  <span>1.0 — Balanced</span>
                  <span>2.0 — Creative</span>
                </div>
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">
                  Max Tokens
                </label>
                <Input
                  type="number"
                  min="1"
                  max="128000"
                  value={wizardData.maxTokens}
                  onChange={(e) => updateField("maxTokens", parseInt(e.target.value) || 2048)}
                  className="h-10"
                  data-testid="wizard-input-tokens"
                />
                <p className="text-[11px] text-muted-foreground mt-1.5">
                  Limits the maximum response length. 2048 tokens is roughly 1500 words.
                </p>
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-4">
              <div>
                <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">
                  Input Schema (JSON)
                </label>
                <Textarea
                  placeholder={'{\n  "type": "object",\n  "properties": {\n    "content": { "type": "string" }\n  },\n  "required": ["content"]\n}'}
                  value={wizardData.inputSchema}
                  onChange={(e) => updateField("inputSchema", e.target.value)}
                  className="min-h-[120px] text-[13px] font-mono"
                  data-testid="wizard-input-schema"
                />
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">
                  Output Schema (JSON)
                </label>
                <Textarea
                  placeholder={'{\n  "type": "object",\n  "properties": {\n    "score": { "type": "number" }\n  }\n}'}
                  value={wizardData.outputSchema}
                  onChange={(e) => updateField("outputSchema", e.target.value)}
                  className="min-h-[120px] text-[13px] font-mono"
                  data-testid="wizard-output-schema"
                />
              </div>
            </div>
          )}

          {currentStep === 6 && (
            <div className="space-y-4">
              <Card className="p-4 space-y-3 bg-muted/20">
                <h3 className="text-sm font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Configuration Summary
                </h3>
                <div className="grid grid-cols-2 gap-3 text-[12px]">
                  <div>
                    <span className="text-muted-foreground">Name:</span>
                    <p className="font-medium">{wizardData.name || "Untitled"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Model:</span>
                    <p className="font-medium">{wizardData.model}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Temperature:</span>
                    <p className="font-medium">{wizardData.temperature}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Max Tokens:</span>
                    <p className="font-medium">{wizardData.maxTokens}</p>
                  </div>
                </div>
                {wizardData.systemPrompt && (
                  <div className="text-[12px]">
                    <span className="text-muted-foreground">System Prompt:</span>
                    <p className="font-mono text-[11px] mt-1 bg-background p-2 rounded truncate">
                      {wizardData.systemPrompt}
                    </p>
                  </div>
                )}
                <div className="text-[12px]">
                  <span className="text-muted-foreground">Prompt Template:</span>
                  <pre className="font-mono text-[11px] mt-1 bg-background p-2 rounded max-h-24 overflow-auto whitespace-pre-wrap">
                    {wizardData.currentContent.slice(0, 300)}
                    {wizardData.currentContent.length > 300 && "..."}
                  </pre>
                </div>
              </Card>

              {!isNewPrompt && (
                <div>
                  <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">
                    Commit Message (optional)
                  </label>
                  <div className="flex gap-2">
                    <GitCommit className="w-4 h-4 text-muted-foreground mt-2.5 shrink-0" />
                    <Input
                      placeholder="Describe what changed..."
                      value={wizardData.commitMsg}
                      onChange={(e) => updateField("commitMsg", e.target.value)}
                      className="h-10"
                      data-testid="wizard-input-commit"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Footer navigation */}
      <div className="px-5 py-3 border-t border-border bg-card/30 flex items-center justify-between">
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5"
            onClick={() => setMode("choose")}
            data-testid="btn-wizard-cancel"
          >
            Cancel
          </Button>
          {!isFirst && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => setCurrentStep((s) => s - 1)}
              data-testid="btn-wizard-back"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Back
            </Button>
          )}
        </div>
        {isLast ? (
          <Button
            size="sm"
            className="gap-1.5"
            onClick={handleFinish}
            data-testid="btn-wizard-finish"
          >
            <Rocket className="w-3.5 h-3.5" />
            {isNewPrompt ? "Create Prompt" : "Save & Commit"}
          </Button>
        ) : (
          <Button
            size="sm"
            className="gap-1.5"
            onClick={() => setCurrentStep((s) => s + 1)}
            data-testid="btn-wizard-next"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
}
