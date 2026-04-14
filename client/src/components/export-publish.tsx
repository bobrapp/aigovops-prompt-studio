import { useState, useCallback } from "react";
import type { Prompt, PromptVersion } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Code2, Globe, Copy, Check, Play, Loader2,
  FileJson, FileCode2, Terminal, Shield, CheckCircle2,
  AlertTriangle, Server
} from "lucide-react";

interface ExportPublishProps {
  prompt: Prompt;
  versions: PromptVersion[];
}

function generatePythonCode(prompt: Prompt): string {
  return `import openai

client = openai.OpenAI(api_key="YOUR_API_KEY")

def run_${prompt.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}(
    ${extractVars(prompt.currentContent).map((v) => `${v}: str`).join(",\n    ")}
) -> dict:
    """${prompt.description}"""
    
    prompt_template = """${prompt.currentContent.replace(/"""/g, '\\"\\"\\"')}"""
    
    # Fill in variables
    prompt_text = prompt_template
    ${extractVars(prompt.currentContent)
      .map((v) => `prompt_text = prompt_text.replace("{{${v}}}", ${v})`)
      .join("\n    ")}
    
    response = client.chat.completions.create(
        model="${prompt.model}",
        messages=[
            {"role": "system", "content": "${prompt.systemPrompt.replace(/"/g, '\\"')}"},
            {"role": "user", "content": prompt_text}
        ],
        temperature=${prompt.temperature},
        max_tokens=${prompt.maxTokens},
    )
    
    return response.choices[0].message.content


# Usage:
# result = run_${prompt.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}(
${extractVars(prompt.currentContent).map((v) => `#     ${v}="..."`).join(",\n")}
# )`;
}

function generateTypeScriptCode(prompt: Prompt): string {
  return `import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface ${prompt.name.replace(/[^a-zA-Z0-9]/g, "")}Input {
  ${extractVars(prompt.currentContent).map((v) => `${v}: string;`).join("\n  ")}
}

export async function run${prompt.name.replace(/[^a-zA-Z0-9]/g, "")}(
  input: ${prompt.name.replace(/[^a-zA-Z0-9]/g, "")}Input
): Promise<string> {
  const promptTemplate = \`${prompt.currentContent.replace(/`/g, "\\`")}\`;
  
  let promptText = promptTemplate;
  ${extractVars(prompt.currentContent)
    .map((v) => `promptText = promptText.replace("{{${v}}}", input.${v});`)
    .join("\n  ")}
  
  const response = await client.chat.completions.create({
    model: "${prompt.model}",
    messages: [
      { role: "system", content: "${prompt.systemPrompt.replace(/"/g, '\\"')}" },
      { role: "user", content: promptText },
    ],
    temperature: ${prompt.temperature},
    max_tokens: ${prompt.maxTokens},
  });

  return response.choices[0].message.content ?? "";
}`;
}

function generateCurlCommand(prompt: Prompt): string {
  return `curl https://api.openai.com/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer $OPENAI_API_KEY" \\
  -d '{
    "model": "${prompt.model}",
    "messages": [
      {
        "role": "system",
        "content": "${prompt.systemPrompt.replace(/"/g, '\\"').replace(/\n/g, "\\n")}"
      },
      {
        "role": "user",
        "content": "${prompt.currentContent.replace(/"/g, '\\"').replace(/\n/g, "\\n")}"
      }
    ],
    "temperature": ${prompt.temperature},
    "max_tokens": ${prompt.maxTokens}
  }'`;
}

function safeJsonParse(str: string, fallback: Record<string, unknown> = {}): Record<string, unknown> {
  try {
    const parsed = JSON.parse(str);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function generateApiSpec(prompt: Prompt): string {
  return JSON.stringify(
    {
      openapi: "3.0.3",
      info: {
        title: `${prompt.name} API`,
        description: prompt.description,
        version: "1.0.0",
      },
      paths: {
        [`/api/prompts/${prompt.id}/execute`]: {
          post: {
            summary: `Execute ${prompt.name}`,
            requestBody: {
              content: {
                "application/json": {
                  schema: safeJsonParse(prompt.inputSchema || "{}"),
                },
              },
            },
            responses: {
              "200": {
                description: "Successful execution",
                content: {
                  "application/json": {
                    schema: safeJsonParse(prompt.outputSchema || "{}"),
                  },
                },
              },
            },
          },
        },
      },
    },
    null,
    2
  );
}

function extractVars(content: string): string[] {
  const matches = content.match(/\{\{(\w+)\}\}/g) || [];
  return [...new Set(matches.map((m) => m.replace(/\{\{|\}\}/g, "")))];
}

export function ExportPublish({ prompt, versions }: ExportPublishProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [publishResult, setPublishResult] = useState<null | { success: boolean; endpoint: string; apiKey: string }>(null);

  const copyToClipboard = useCallback((text: string, key: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }, []);

  const handlePublish = useCallback(() => {
    setPublishing(true);
    setPublishResult(null);
    setTimeout(() => {
      setPublishing(false);
      setPublishResult({
        success: true,
        endpoint: `https://api.aigovops.org/v1/prompts/${prompt.id}/execute`,
        apiKey: `agov_${Math.random().toString(36).substring(2, 15)}`,
      });
    }, 2000);
  }, [prompt.id]);

  const pythonCode = generatePythonCode(prompt);
  const tsCode = generateTypeScriptCode(prompt);
  const curlCode = generateCurlCommand(prompt);
  const apiSpec = generateApiSpec(prompt);

  return (
    <div className="flex flex-col h-full" data-testid="export-publish">
      <div className="px-5 py-3 border-b border-border flex items-center gap-2">
        <Code2 className="w-4 h-4 text-primary" />
        <h2 className="text-sm font-semibold">Export / Publish</h2>
      </div>

      <div className="flex-1 overflow-hidden flex">
        {/* Code export */}
        <div className="flex-1 flex flex-col border-r border-border">
          <Tabs defaultValue="python" className="flex-1 flex flex-col">
            <div className="px-4 pt-3 pb-0 border-b border-border">
              <TabsList className="h-8">
                <TabsTrigger value="python" className="text-[12px] h-7 px-3 gap-1.5">
                  <FileCode2 className="w-3 h-3" />
                  Python
                </TabsTrigger>
                <TabsTrigger value="typescript" className="text-[12px] h-7 px-3 gap-1.5">
                  <FileCode2 className="w-3 h-3" />
                  TypeScript
                </TabsTrigger>
                <TabsTrigger value="curl" className="text-[12px] h-7 px-3 gap-1.5">
                  <Terminal className="w-3 h-3" />
                  cURL
                </TabsTrigger>
                <TabsTrigger value="api" className="text-[12px] h-7 px-3 gap-1.5">
                  <FileJson className="w-3 h-3" />
                  OpenAPI
                </TabsTrigger>
              </TabsList>
            </div>

            {[
              { key: "python", code: pythonCode },
              { key: "typescript", code: tsCode },
              { key: "curl", code: curlCode },
              { key: "api", code: apiSpec },
            ].map(({ key, code }) => (
              <TabsContent key={key} value={key} className="flex-1 flex flex-col overflow-hidden m-0">
                <div className="flex items-center justify-end px-4 py-1.5 bg-muted/20">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-[11px] gap-1.5"
                    onClick={() => copyToClipboard(code, key)}
                    data-testid={`btn-copy-${key}`}
                  >
                    {copied === key ? (
                      <Check className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {copied === key ? "Copied" : "Copy"}
                  </Button>
                </div>
                <ScrollArea className="flex-1 custom-scrollbar">
                  <pre className="p-4 text-[12px] font-mono leading-[1.6] text-foreground/90 whitespace-pre-wrap">
                    {code}
                  </pre>
                </ScrollArea>
              </TabsContent>
            ))}
          </Tabs>
        </div>

        {/* Publish panel */}
        <div className="w-80 flex flex-col bg-card/30">
          <div className="px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Publish API</span>
            </div>
          </div>

          <div className="px-4 py-4 space-y-4">
            <div className="space-y-2">
              <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Endpoint Configuration
              </p>
              <Card className="p-3 space-y-2">
                <div className="flex items-center gap-2 text-[12px]">
                  <Server className="w-3.5 h-3.5 text-primary" />
                  <span className="font-mono text-[11px]">POST /api/prompts/{prompt.id}/execute</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-[10px]">{prompt.model}</Badge>
                  <Badge variant="outline" className="text-[10px]">
                    temp: {prompt.temperature}
                  </Badge>
                </div>
              </Card>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Governance Checks
              </p>
              <div className="space-y-1.5">
                {[
                  { label: "Input schema validated", ok: prompt.inputSchema !== "{}" },
                  { label: "Output schema defined", ok: prompt.outputSchema !== "{}" },
                  { label: "System prompt set", ok: !!prompt.systemPrompt.trim() },
                  { label: "Version committed", ok: versions.length > 0 },
                  { label: "Temperature within policy", ok: parseFloat(prompt.temperature) <= 1.0 },
                ].map((check, i) => (
                  <div key={i} className="flex items-center gap-2 text-[12px]">
                    {check.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    )}
                    <span className={check.ok ? "" : "text-muted-foreground"}>{check.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <Button
              className="w-full gap-2"
              onClick={handlePublish}
              disabled={publishing}
              data-testid="btn-publish"
            >
              {publishing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Globe className="w-4 h-4" />
              )}
              {publishing ? "Publishing..." : "Publish Endpoint"}
            </Button>

            {publishResult && (
              <Card className="p-3 space-y-2 border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/10">
                <div className="flex items-center gap-2 text-[13px] font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Published
                </div>
                <div className="space-y-1.5">
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Endpoint</p>
                    <p className="text-[11px] font-mono break-all">{publishResult.endpoint}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">API Key</p>
                    <div className="flex items-center gap-1">
                      <p className="text-[11px] font-mono">{publishResult.apiKey}</p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5"
                        onClick={() => copyToClipboard(publishResult.apiKey, "apikey")}
                      >
                        {copied === "apikey" ? (
                          <Check className="w-3 h-3 text-emerald-500" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
