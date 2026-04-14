import { useState, useCallback } from "react";
import type { Prompt, PromptVersion } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Save, GitCommit, RotateCcw, Settings2, Variable, Copy, Check } from "lucide-react";

interface PromptEditorProps {
  prompt: Prompt;
  onUpdate: (id: number, updates: Partial<Prompt>) => void;
  onCommit: (version: Omit<PromptVersion, "id">) => void;
  versions: PromptVersion[];
}

function extractVariables(content: string): string[] {
  const matches = content.match(/\{\{(\w+)\}\}/g) || [];
  return [...new Set(matches.map((m) => m.replace(/\{\{|\}\}/g, "")))];
}

export function PromptEditor({ prompt, onUpdate, onCommit, versions }: PromptEditorProps) {
  const [commitMsg, setCommitMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const variables = extractVariables(prompt.currentContent);
  const latestVersion = versions.length > 0 ? versions[versions.length - 1] : null;

  const handleCommit = useCallback(() => {
    if (!commitMsg.trim()) return;
    const nextVersion = latestVersion
      ? `v${(parseFloat(latestVersion.version.replace("v", "")) + 0.1).toFixed(1)}.0`
      : "v1.0.0";
    onCommit({
      promptId: prompt.id,
      version: nextVersion,
      content: prompt.currentContent,
      systemPrompt: prompt.systemPrompt,
      message: commitMsg,
      author: "bob",
      timestamp: new Date().toISOString(),
    });
    setCommitMsg("");
  }, [commitMsg, prompt, latestVersion, onCommit]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(prompt.currentContent).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [prompt.currentContent]);

  const lineCount = prompt.currentContent.split("\n").length;

  return (
    <div className="flex flex-col h-full" data-testid="prompt-editor">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-card/50">
        <div className="flex items-center gap-3 min-w-0">
          <Input
            value={prompt.name}
            onChange={(e) => onUpdate(prompt.id, { name: e.target.value })}
            className="text-base font-semibold bg-transparent border-none px-0 h-auto focus-visible:ring-0 max-w-xs"
            data-testid="input-prompt-name"
          />
          <Badge
            variant={prompt.status === "published" ? "default" : "secondary"}
            className="text-[11px] shrink-0"
          >
            {prompt.status}
          </Badge>
          {latestVersion && (
            <span className="text-[11px] text-muted-foreground shrink-0">
              {latestVersion.version}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCopy} data-testid="btn-copy-prompt">
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copy prompt</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Editor area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <Tabs defaultValue="prompt" className="flex-1 flex flex-col">
            <div className="px-5 pt-3 pb-0">
              <TabsList className="h-8">
                <TabsTrigger value="prompt" className="text-[13px] h-7 px-3">User Prompt</TabsTrigger>
                <TabsTrigger value="system" className="text-[13px] h-7 px-3">System Prompt</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="prompt" className="flex-1 px-5 py-3 overflow-hidden">
              <div className="h-full flex rounded-md border border-border bg-background overflow-hidden">
                {/* Line numbers */}
                <div className="py-3 px-0 bg-muted/30 select-none overflow-hidden">
                  {Array.from({ length: lineCount }, (_, i) => (
                    <div key={i} className="line-number text-[12px] leading-[1.6] px-2">
                      {i + 1}
                    </div>
                  ))}
                </div>
                <Textarea
                  value={prompt.currentContent}
                  onChange={(e) => onUpdate(prompt.id, { currentContent: e.target.value })}
                  className="code-editor flex-1 resize-none border-0 rounded-none focus-visible:ring-0 text-[13px] leading-[1.6] p-3"
                  data-testid="textarea-prompt-content"
                />
              </div>
            </TabsContent>

            <TabsContent value="system" className="flex-1 px-5 py-3 overflow-hidden">
              <Textarea
                value={prompt.systemPrompt}
                onChange={(e) => onUpdate(prompt.id, { systemPrompt: e.target.value })}
                placeholder="Enter system prompt..."
                className="code-editor h-full resize-none text-[13px] leading-[1.6]"
                data-testid="textarea-system-prompt"
              />
            </TabsContent>
          </Tabs>

          {/* Commit bar */}
          <div className="px-5 py-3 border-t border-border bg-card/30 flex items-center gap-2">
            <GitCommit className="w-4 h-4 text-muted-foreground shrink-0" />
            <Input
              value={commitMsg}
              onChange={(e) => setCommitMsg(e.target.value)}
              placeholder="Commit message..."
              className="h-8 text-[13px] flex-1"
              onKeyDown={(e) => e.key === "Enter" && handleCommit()}
              data-testid="input-commit-msg"
            />
            <Button
              size="sm"
              onClick={handleCommit}
              disabled={!commitMsg.trim()}
              className="h-8 text-[13px] gap-1.5"
              data-testid="btn-commit"
            >
              <Save className="w-3.5 h-3.5" />
              Commit
            </Button>
          </div>
        </div>

        {/* Right panel — settings & variables */}
        <div className="w-64 border-l border-border bg-card/30 flex flex-col overflow-auto custom-scrollbar">
          <div className="px-4 py-3 border-b border-border">
            <div className="flex items-center gap-1.5 text-sm font-medium mb-3">
              <Settings2 className="w-3.5 h-3.5" />
              Settings
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Model</label>
                <Select
                  value={prompt.model}
                  onValueChange={(v) => onUpdate(prompt.id, { model: v })}
                >
                  <SelectTrigger className="h-8 text-[13px] mt-1" data-testid="select-model">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                    <SelectItem value="gpt-4o-mini">GPT-4o Mini</SelectItem>
                    <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                    <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                    <SelectItem value="claude-3.5-sonnet">Claude 3.5 Sonnet</SelectItem>
                    <SelectItem value="claude-3-opus">Claude 3 Opus</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Temperature</label>
                <Input
                  type="number"
                  min="0"
                  max="2"
                  step="0.1"
                  value={prompt.temperature}
                  onChange={(e) => onUpdate(prompt.id, { temperature: e.target.value })}
                  className="h-8 text-[13px] mt-1"
                  data-testid="input-temperature"
                />
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Max Tokens</label>
                <Input
                  type="number"
                  min="1"
                  max="128000"
                  value={prompt.maxTokens}
                  onChange={(e) => onUpdate(prompt.id, { maxTokens: parseInt(e.target.value) || 2048 })}
                  className="h-8 text-[13px] mt-1"
                  data-testid="input-max-tokens"
                />
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Status</label>
                <Select
                  value={prompt.status}
                  onValueChange={(v) => onUpdate(prompt.id, { status: v })}
                >
                  <SelectTrigger className="h-8 text-[13px] mt-1" data-testid="select-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Separator />

          <div className="px-4 py-3">
            <div className="flex items-center gap-1.5 text-sm font-medium mb-2">
              <Variable className="w-3.5 h-3.5" />
              Variables
              <Badge variant="secondary" className="text-[10px] ml-auto h-4 px-1.5">
                {variables.length}
              </Badge>
            </div>
            {variables.length === 0 ? (
              <p className="text-[12px] text-muted-foreground">
                Use {'{{variable_name}}'} syntax in your prompt to define input variables.
              </p>
            ) : (
              <div className="space-y-1">
                {variables.map((v) => (
                  <div
                    key={v}
                    className="flex items-center gap-2 px-2 py-1 rounded bg-muted/50 text-[12px] font-mono"
                  >
                    <span className="text-primary">{'{{'}</span>
                    <span className="text-foreground">{v}</span>
                    <span className="text-primary">{'}}'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
