import { useState, useCallback } from "react";
import type { Prompt, TestRun } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  FlaskConical, Play, Clock, Zap, Hash, CheckCircle2,
  XCircle, Loader2, RotateCcw
} from "lucide-react";

interface TestingPanelProps {
  prompt: Prompt;
  testRuns: TestRun[];
  onAddRun: (run: Omit<TestRun, "id">) => void;
}

function formatDuration(ms: number | null) {
  if (!ms) return "-";
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;
}

// Simulate an API response with realistic delay
function simulateResponse(input: string, prompt: Prompt): Promise<{ output: string; duration: number; tokens: number }> {
  return new Promise((resolve) => {
    const delay = 800 + Math.random() * 2000;
    setTimeout(() => {
      let parsed: Record<string, unknown> = {};
      try { parsed = JSON.parse(input); } catch {}

      const isCompliant = Math.random() > 0.4;
      const score = isCompliant ? 70 + Math.floor(Math.random() * 30) : 20 + Math.floor(Math.random() * 40);
      const output = JSON.stringify({
        compliant: isCompliant,
        score,
        violations: isCompliant
          ? []
          : ["Potential bias in decision criteria", "Missing documentation trail"],
        recommendations: [
          "Add human review for edge cases",
          "Document decision rationale in audit log",
        ],
        metadata: {
          model: prompt.model,
          prompt_version: "latest",
          evaluated_at: new Date().toISOString(),
        },
      }, null, 2);

      resolve({
        output,
        duration: Math.round(delay),
        tokens: 200 + Math.floor(Math.random() * 600),
      });
    }, delay);
  });
}

export function TestingPanel({ prompt, testRuns, onAddRun }: TestingPanelProps) {
  const [input, setInput] = useState(
    testRuns.length > 0 ? testRuns[testRuns.length - 1].input : '{\n  "ai_output": "",\n  "policy_framework": "",\n  "risk_level": "medium"\n}'
  );
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);

  const handleRun = useCallback(async () => {
    setRunning(true);
    setOutput("");
    try {
      const result = await simulateResponse(input, prompt);
      setOutput(result.output);
      onAddRun({
        promptId: prompt.id,
        input,
        output: result.output,
        model: prompt.model,
        status: "completed",
        duration: result.duration,
        tokens: result.tokens,
        timestamp: new Date().toISOString(),
      });
    } catch {
      setOutput("Error: Simulation failed");
    } finally {
      setRunning(false);
    }
  }, [input, prompt, onAddRun]);

  return (
    <div className="flex h-full" data-testid="testing-panel">
      {/* Input / Output split */}
      <div className="flex-1 flex flex-col">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-semibold">Input / Output Testing</h2>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-[11px]">
              {prompt.model}
            </Badge>
            <Button
              size="sm"
              onClick={handleRun}
              disabled={running}
              className="h-8 text-[13px] gap-1.5"
              data-testid="btn-run-test"
            >
              {running ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              {running ? "Running..." : "Run Test"}
            </Button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Input pane */}
          <div className="flex-1 flex flex-col border-r border-border">
            <div className="px-4 py-2 border-b border-border bg-muted/20">
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Input (JSON)
              </span>
            </div>
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="code-editor flex-1 resize-none border-0 rounded-none focus-visible:ring-0 text-[13px] leading-[1.6] p-4"
              placeholder="Enter test input as JSON..."
              data-testid="textarea-test-input"
            />
          </div>

          {/* Output pane */}
          <div className="flex-1 flex flex-col">
            <div className="px-4 py-2 border-b border-border bg-muted/20">
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Output
              </span>
            </div>
            <ScrollArea className="flex-1">
              <pre className="p-4 text-[13px] font-mono leading-[1.6] text-foreground/90 whitespace-pre-wrap">
                {running ? (
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin inline" />
                    Generating response...
                  </span>
                ) : output ? (
                  output
                ) : (
                  <span className="text-muted-foreground">Run a test to see output here</span>
                )}
              </pre>
            </ScrollArea>
          </div>
        </div>
      </div>

      {/* Test history sidebar */}
      <div className="w-72 border-l border-border flex flex-col bg-card/30">
        <div className="px-4 py-3 border-b border-border">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Test History</span>
            <Badge variant="secondary" className="text-[10px]">
              {testRuns.length} runs
            </Badge>
          </div>
        </div>
        <ScrollArea className="flex-1 custom-scrollbar">
          <div className="p-2 space-y-1">
            {[...testRuns].reverse().map((run) => (
              <Card
                key={run.id}
                className="p-3 cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => {
                  setInput(run.input);
                  setOutput(run.output);
                }}
                data-testid={`test-run-${run.id}`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  {run.status === "completed" ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-destructive" />
                  )}
                  <span className="text-[12px] font-medium">{run.model}</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDuration(run.duration)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Hash className="w-3 h-3" />
                    {run.tokens || 0} tokens
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1 truncate">
                  {new Date(run.timestamp).toLocaleString()}
                </p>
              </Card>
            ))}
            {testRuns.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <FlaskConical className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-[13px]">No test runs yet</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
