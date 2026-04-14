import { useState, useCallback } from "react";
import type { Prompt } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import {
  Cpu, Play, Loader2, Settings2, Thermometer, Hash,
  MessageSquare, Bot, User, BarChart3
} from "lucide-react";

interface ModelPreviewProps {
  prompt: Prompt;
}

interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

const MODELS = [
  { id: "gpt-4o", name: "GPT-4o", provider: "OpenAI", maxCtx: 128000 },
  { id: "gpt-4o-mini", name: "GPT-4o Mini", provider: "OpenAI", maxCtx: 128000 },
  { id: "gpt-4-turbo", name: "GPT-4 Turbo", provider: "OpenAI", maxCtx: 128000 },
  { id: "gpt-3.5-turbo", name: "GPT-3.5 Turbo", provider: "OpenAI", maxCtx: 16385 },
  { id: "claude-3.5-sonnet", name: "Claude 3.5 Sonnet", provider: "Anthropic", maxCtx: 200000 },
  { id: "claude-3-opus", name: "Claude 3 Opus", provider: "Anthropic", maxCtx: 200000 },
];

function simulateChat(messages: Message[], model: string, temp: number): Promise<string> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lastUser = messages.filter((m) => m.role === "user").pop();
      const userMsg = lastUser?.content || "";

      // Generate contextual simulated responses
      const responses = [
        `Based on my analysis using ${model} (temperature: ${temp}):\n\n**Compliance Assessment:**\n- The input has been evaluated against the governance framework\n- Risk level: Medium\n- Overall compliance score: 78/100\n\n**Key Findings:**\n1. Data handling procedures meet baseline requirements\n2. Transparency documentation needs improvement\n3. Bias testing results within acceptable thresholds\n\n**Recommendations:**\n- Implement quarterly bias audits\n- Update privacy impact assessment\n- Add human-in-the-loop for high-risk decisions`,
        `**Governance Analysis Report**\n\nModel: ${model}\n\nAfter reviewing the provided context:\n\n1. **Policy Alignment**: 85% aligned with current frameworks\n2. **Risk Indicators**: 2 medium-priority items flagged\n3. **Compliance Status**: Conditional pass\n\n\`\`\`json\n{\n  "status": "conditional_pass",\n  "score": 85,\n  "next_review": "2026-05-14",\n  "action_items": 3\n}\`\`\`\n\nThe system demonstrates adequate governance controls with minor improvements needed in documentation and audit trail completeness.`,
        `Executing evaluation pipeline...\n\n**Step 1: Input Validation** — Passed\n**Step 2: Policy Matching** — 3 policies matched\n**Step 3: Risk Scoring** — Score: 72\n**Step 4: Compliance Check** — Review needed\n\nSummary: The AI output requires additional context before approval. Recommend adding:\n- Explainability metadata\n- Decision justification field\n- Stakeholder notification flag`,
      ];

      resolve(responses[Math.floor(Math.random() * responses.length)]);
    }, 1000 + Math.random() * 1500);
  });
}

export function ModelPreview({ prompt }: ModelPreviewProps) {
  const [model, setModel] = useState(prompt.model);
  const [temperature, setTemperature] = useState(parseFloat(prompt.temperature));
  const [maxTokens, setMaxTokens] = useState(prompt.maxTokens);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [generating, setGenerating] = useState(false);

  const selectedModel = MODELS.find((m) => m.id === model) || MODELS[0];

  const handleSend = useCallback(async () => {
    if (!input.trim() || generating) return;

    const newMessages: Message[] = [
      ...messages,
      { role: "user", content: input },
    ];
    if (prompt.systemPrompt && messages.length === 0) {
      newMessages.unshift({ role: "system", content: prompt.systemPrompt });
    }
    setMessages(newMessages);
    setInput("");
    setGenerating(true);

    try {
      const response = await simulateChat(newMessages, model, temperature);
      setMessages([...newMessages, { role: "assistant", content: response }]);
    } finally {
      setGenerating(false);
    }
  }, [input, messages, model, temperature, prompt.systemPrompt, generating]);

  return (
    <div className="flex h-full" data-testid="model-preview">
      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        <div className="px-5 py-3 border-b border-border flex items-center gap-2">
          <Cpu className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold">AI Model Preview</h2>
          <Badge variant="secondary" className="text-[11px] ml-2">
            {selectedModel.name}
          </Badge>
          <Badge variant="outline" className="text-[10px]">
            {selectedModel.provider}
          </Badge>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 custom-scrollbar">
          <div className="p-5 space-y-4">
            {messages.length === 0 && !generating && (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <Bot className="w-10 h-10 mb-3 opacity-20" />
                <p className="text-sm mb-1">Model Preview</p>
                <p className="text-[12px] text-center max-w-sm">
                  Test your prompt with simulated AI model responses.
                  Send a message to begin.
                </p>
              </div>
            )}

            {messages.filter((m) => m.role !== "system").map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
                {msg.role === "assistant" && (
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                )}
                <Card className={`max-w-[75%] p-3 ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-card"
                }`}>
                  <div className="text-[13px] leading-[1.6] whitespace-pre-wrap">{msg.content}</div>
                </Card>
                {msg.role === "user" && (
                  <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {generating && (
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
                <Card className="p-3 bg-card">
                  <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating response...
                  </div>
                </Card>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input */}
        <div className="px-5 py-3 border-t border-border flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message to test the model..."
            className="min-h-[40px] max-h-[120px] text-[13px] resize-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            data-testid="textarea-chat-input"
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={generating || !input.trim()}
            className="h-10 w-10 shrink-0"
            data-testid="btn-send-message"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Config panel */}
      <div className="w-64 border-l border-border flex flex-col bg-card/30">
        <div className="px-4 py-3 border-b border-border">
          <div className="flex items-center gap-1.5 text-sm font-medium">
            <Settings2 className="w-3.5 h-3.5" />
            Configuration
          </div>
        </div>

        <div className="px-4 py-4 space-y-5">
          <div>
            <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">
              Model
            </label>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger className="h-8 text-[13px] mt-1" data-testid="select-preview-model">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MODELS.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    <span className="flex items-center gap-2">
                      {m.name}
                      <span className="text-[10px] text-muted-foreground">{m.provider}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">
                Temperature
              </label>
              <span className="text-[12px] font-mono text-primary">{temperature.toFixed(1)}</span>
            </div>
            <Slider
              min={0}
              max={2}
              step={0.1}
              value={[temperature]}
              onValueChange={([v]) => setTemperature(v)}
              className="mt-2"
              data-testid="slider-temperature"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
              <span>Precise</span>
              <span>Creative</span>
            </div>
          </div>

          <Separator />

          <div>
            <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider mb-2">
              Model Info
            </p>
            <div className="space-y-1.5 text-[12px]">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Provider</span>
                <span>{selectedModel.provider}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Context</span>
                <span>{(selectedModel.maxCtx / 1000).toFixed(0)}k tokens</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Messages</span>
                <span>{messages.length}</span>
              </div>
            </div>
          </div>

          <Separator />

          <Button
            variant="secondary"
            size="sm"
            className="w-full text-[13px]"
            onClick={() => setMessages([])}
            data-testid="btn-clear-chat"
          >
            Clear Conversation
          </Button>
        </div>
      </div>
    </div>
  );
}
