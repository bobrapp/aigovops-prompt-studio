import type { AuditEntry } from "@/lib/auth-store";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Shield, FileText, GitCommit, FlaskConical, Rocket, Lock, Phone, CheckCircle2, Clock, Hash } from "lucide-react";

interface AuditLogProps {
  entries: AuditEntry[];
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return (
    d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) +
    " at " +
    d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit" })
  );
}

const ACTION_CONFIG: Record<string, { icon: typeof Shield; color: string; label: string }> = {
  session_created: { icon: Lock, color: "text-blue-500", label: "Session Created" },
  "2fa_initiated": { icon: Phone, color: "text-amber-500", label: "2FA Initiated" },
  "2fa_verified": { icon: CheckCircle2, color: "text-emerald-500", label: "2FA Verified" },
  version_committed: { icon: GitCommit, color: "text-primary", label: "Version Committed" },
  prompt_created: { icon: FileText, color: "text-purple-500", label: "Prompt Created" },
  prompt_updated: { icon: FileText, color: "text-blue-500", label: "Prompt Updated" },
  test_run: { icon: FlaskConical, color: "text-amber-500", label: "Test Run" },
  published: { icon: Rocket, color: "text-emerald-500", label: "Published" },
  wizard_completed: { icon: Shield, color: "text-primary", label: "Wizard Completed" },
};

export function AuditLog({ entries }: AuditLogProps) {
  const reversed = [...entries].reverse();

  return (
    <div className="flex flex-col h-full" data-testid="audit-log">
      <div className="px-5 py-3 border-b border-border bg-card/50">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold">Immutable Audit Log</h2>
          <Badge variant="secondary" className="text-[10px] ml-auto">
            {entries.length} entries
          </Badge>
        </div>
        <p className="text-[11px] text-muted-foreground mt-1">
          Tamper-evident chain of all actions. Each entry is hash-linked to its predecessor.
        </p>
      </div>

      <ScrollArea className="flex-1 custom-scrollbar">
        {reversed.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <Shield className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm">No audit entries yet</p>
            <p className="text-[12px] mt-1">Actions will be logged as you use the studio</p>
          </div>
        ) : (
          <div className="p-4 space-y-2">
            {reversed.map((entry) => {
              const config = ACTION_CONFIG[entry.action] || {
                icon: Shield,
                color: "text-muted-foreground",
                label: entry.action,
              };
              const Icon = config.icon;

              return (
                <Card
                  key={entry.id}
                  className="p-3 hover:bg-muted/30 transition-colors"
                  data-testid={`audit-entry-${entry.id}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 ${config.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-medium">{config.label}</span>
                        <Badge variant="outline" className="text-[9px] font-mono px-1.5">
                          #{entry.id}
                        </Badge>
                      </div>
                      <p className="text-[12px] text-muted-foreground mt-0.5 truncate">
                        {entry.detail}
                      </p>
                      <div className="flex items-center gap-4 mt-1.5">
                        <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {formatDate(entry.timestamp)}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-muted-foreground font-mono">
                          <Hash className="w-3 h-3" />
                          {entry.hash}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
