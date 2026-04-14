import { useState, useMemo } from "react";
import type { Prompt } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import {
  Shield, CheckCircle2, AlertTriangle, XCircle, FileJson,
  ArrowRight, RefreshCw
} from "lucide-react";

interface TypeCheckingProps {
  prompt: Prompt;
  onUpdate: (id: number, updates: Partial<Prompt>) => void;
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

function validateJsonSchema(schemaStr: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!schemaStr.trim() || schemaStr.trim() === "{}") {
    return { valid: true, errors: [], warnings: ["Schema is empty — consider defining a structure"] };
  }

  try {
    const schema = JSON.parse(schemaStr);

    if (typeof schema !== "object" || Array.isArray(schema)) {
      errors.push("Schema must be a JSON object");
      return { valid: false, errors, warnings };
    }

    if (!schema.type) warnings.push("Missing 'type' field — should be 'object' for most schemas");
    if (schema.type && schema.type !== "object") warnings.push(`Top-level type is '${schema.type}' — typically should be 'object'`);
    if (schema.properties) {
      const props = Object.keys(schema.properties);
      if (props.length === 0) warnings.push("Properties object is empty");
      props.forEach((key) => {
        const prop = schema.properties[key];
        if (!prop.type) warnings.push(`Property '${key}' is missing a type`);
      });
    } else if (schema.type === "object") {
      warnings.push("Object type without 'properties' — add property definitions");
    }
    if (schema.required && !Array.isArray(schema.required)) {
      errors.push("'required' must be an array");
    }

    return { valid: errors.length === 0, errors, warnings };
  } catch (e: any) {
    errors.push(`Invalid JSON: ${e.message}`);
    return { valid: false, errors, warnings };
  }
}

function SchemaPreview({ schemaStr }: { schemaStr: string }) {
  try {
    const schema = JSON.parse(schemaStr);
    if (!schema.properties) return <p className="text-[12px] text-muted-foreground">No properties defined</p>;

    const required = schema.required || [];
    return (
      <div className="space-y-1">
        {Object.entries(schema.properties).map(([key, prop]: [string, any]) => (
          <div
            key={key}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-muted/30 text-[12px]"
          >
            <span className="font-mono text-primary font-medium">{key}</span>
            <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
              {prop.type || "any"}
            </Badge>
            {required.includes(key) && (
              <Badge variant="destructive" className="text-[10px] h-4 px-1.5">req</Badge>
            )}
            {prop.enum && (
              <span className="text-muted-foreground text-[10px]">
                [{prop.enum.join(", ")}]
              </span>
            )}
            {prop.description && (
              <span className="text-muted-foreground text-[10px] ml-auto truncate max-w-32">
                {prop.description}
              </span>
            )}
          </div>
        ))}
      </div>
    );
  } catch {
    return <p className="text-[12px] text-muted-foreground">Invalid schema</p>;
  }
}

function ValidationStatus({ result }: { result: ValidationResult }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        {result.valid ? (
          result.warnings.length > 0 ? (
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          )
        ) : (
          <XCircle className="w-4 h-4 text-destructive" />
        )}
        <span className="text-[13px] font-medium">
          {result.valid
            ? result.warnings.length > 0
              ? "Valid with warnings"
              : "Schema valid"
            : "Schema has errors"}
        </span>
      </div>
      {result.errors.map((e, i) => (
        <div key={i} className="flex items-start gap-2 text-[12px] text-destructive pl-6">
          <XCircle className="w-3 h-3 shrink-0 mt-0.5" />
          {e}
        </div>
      ))}
      {result.warnings.map((w, i) => (
        <div key={i} className="flex items-start gap-2 text-[12px] text-amber-600 dark:text-amber-400 pl-6">
          <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
          {w}
        </div>
      ))}
    </div>
  );
}

export function TypeChecking({ prompt, onUpdate }: TypeCheckingProps) {
  const inputValidation = useMemo(() => validateJsonSchema(prompt.inputSchema), [prompt.inputSchema]);
  const outputValidation = useMemo(() => validateJsonSchema(prompt.outputSchema), [prompt.outputSchema]);

  return (
    <div className="flex flex-col h-full" data-testid="type-checking">
      <div className="px-5 py-3 border-b border-border flex items-center gap-2">
        <Shield className="w-4 h-4 text-primary" />
        <h2 className="text-sm font-semibold">Type Checking / Schema</h2>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Input Schema */}
        <div className="flex-1 flex flex-col border-r border-border">
          <div className="px-4 py-2 border-b border-border bg-muted/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileJson className="w-3.5 h-3.5 text-primary" />
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Input Schema
              </span>
            </div>
          </div>

          <div className="flex-1 flex flex-col overflow-hidden">
            <Textarea
              value={prompt.inputSchema}
              onChange={(e) => onUpdate(prompt.id, { inputSchema: e.target.value })}
              className="code-editor flex-1 resize-none border-0 rounded-none focus-visible:ring-0 text-[12px] leading-[1.6] p-4"
              data-testid="textarea-input-schema"
            />
            <div className="p-4 border-t border-border bg-card/30 space-y-3">
              <ValidationStatus result={inputValidation} />
              <div>
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-1.5">
                  Preview
                </p>
                <SchemaPreview schemaStr={prompt.inputSchema} />
              </div>
            </div>
          </div>
        </div>

        {/* Arrow */}
        <div className="flex items-center px-2 bg-muted/10">
          <ArrowRight className="w-5 h-5 text-muted-foreground" />
        </div>

        {/* Output Schema */}
        <div className="flex-1 flex flex-col">
          <div className="px-4 py-2 border-b border-border bg-muted/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileJson className="w-3.5 h-3.5 text-primary" />
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Output Schema
              </span>
            </div>
          </div>

          <div className="flex-1 flex flex-col overflow-hidden">
            <Textarea
              value={prompt.outputSchema}
              onChange={(e) => onUpdate(prompt.id, { outputSchema: e.target.value })}
              className="code-editor flex-1 resize-none border-0 rounded-none focus-visible:ring-0 text-[12px] leading-[1.6] p-4"
              data-testid="textarea-output-schema"
            />
            <div className="p-4 border-t border-border bg-card/30 space-y-3">
              <ValidationStatus result={outputValidation} />
              <div>
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-1.5">
                  Preview
                </p>
                <SchemaPreview schemaStr={prompt.outputSchema} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
