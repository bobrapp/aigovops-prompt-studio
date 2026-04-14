import type { PromptVersion } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { GitBranch, GitCommit, Clock, User, ChevronRight, Diff } from "lucide-react";
import { useState } from "react";

interface VersionHistoryProps {
  versions: PromptVersion[];
  currentContent: string;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) +
    " at " +
    d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function computeDiff(oldText: string, newText: string) {
  const oldLines = oldText.split("\n");
  const newLines = newText.split("\n");
  const maxLen = Math.max(oldLines.length, newLines.length);
  const diff: { type: "same" | "added" | "removed"; line: string }[] = [];
  for (let i = 0; i < maxLen; i++) {
    const oldLine = oldLines[i] ?? "";
    const newLine = newLines[i] ?? "";
    if (oldLine === newLine) {
      diff.push({ type: "same", line: newLine });
    } else {
      if (oldLines[i] !== undefined) diff.push({ type: "removed", line: oldLine });
      if (newLines[i] !== undefined) diff.push({ type: "added", line: newLine });
    }
  }
  return diff;
}

export function VersionHistory({ versions, currentContent }: VersionHistoryProps) {
  const [selectedVersion, setSelectedVersion] = useState<PromptVersion | null>(null);
  const [compareVersion, setCompareVersion] = useState<PromptVersion | null>(null);
  const reversed = [...versions].reverse();

  const diffLines = compareVersion && selectedVersion
    ? computeDiff(compareVersion.content, selectedVersion.content)
    : selectedVersion
      ? computeDiff("", selectedVersion.content)
      : [];

  return (
    <div className="flex h-full" data-testid="version-history">
      {/* Timeline */}
      <div className="w-80 border-r border-border flex flex-col">
        <div className="px-5 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-semibold">Version History</h2>
            <Badge variant="secondary" className="text-[10px] ml-auto">
              {versions.length} commits
            </Badge>
          </div>
        </div>
        <ScrollArea className="flex-1 custom-scrollbar">
          <div className="px-3 py-2 space-y-0.5">
            {reversed.map((v, i) => (
              <button
                key={v.id}
                data-testid={`version-${v.id}`}
                onClick={() => {
                  setSelectedVersion(v);
                  const prev = reversed[i + 1] || null;
                  setCompareVersion(prev);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-md transition-colors ${
                  selectedVersion?.id === v.id
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <GitCommit className="w-3.5 h-3.5 shrink-0 text-primary" />
                  <span className="text-[13px] font-medium truncate">{v.version}</span>
                  <ChevronRight className="w-3 h-3 ml-auto shrink-0 text-muted-foreground" />
                </div>
                <p className="text-[12px] text-muted-foreground mt-1 truncate pl-5.5">
                  {v.message}
                </p>
                <div className="flex items-center gap-3 mt-1.5 pl-5.5">
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <User className="w-3 h-3" />
                    {v.author}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {formatDate(v.timestamp)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Diff view */}
      <div className="flex-1 flex flex-col">
        {selectedVersion ? (
          <>
            <div className="px-5 py-3 border-b border-border flex items-center gap-3">
              <Diff className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">{selectedVersion.version}</span>
              {compareVersion && (
                <>
                  <span className="text-[12px] text-muted-foreground">compared to</span>
                  <span className="text-sm font-medium">{compareVersion.version}</span>
                </>
              )}
            </div>
            <ScrollArea className="flex-1 custom-scrollbar">
              <div className="p-4 font-mono text-[12px] leading-[1.7]">
                {diffLines.map((line, i) => (
                  <div
                    key={i}
                    className={`px-3 py-0.5 ${
                      line.type === "added"
                        ? "diff-added text-emerald-600 dark:text-emerald-400"
                        : line.type === "removed"
                          ? "diff-removed text-red-600 dark:text-red-400"
                          : "text-foreground/70"
                    }`}
                  >
                    <span className="inline-block w-5 text-right mr-3 text-muted-foreground select-none">
                      {line.type === "added" ? "+" : line.type === "removed" ? "-" : " "}
                    </span>
                    {line.line || "\u00A0"}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
            <GitBranch className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm">Select a version to view changes</p>
          </div>
        )}
      </div>
    </div>
  );
}
