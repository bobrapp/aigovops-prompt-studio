import { AiGovOpsLogo } from "./aigovops-logo";
import { useTheme } from "./theme-provider";
import type { Prompt } from "@shared/schema";
import {
  FileText, FlaskConical, GitBranch, Workflow, Cpu, Code2,
  Globe, Plus, Sun, Moon, Shield, CheckCircle2, AlertTriangle,
  ChevronDown, Heart, Sparkles, ScrollText, Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useState } from "react";
import { Link } from "wouter";

interface AppSidebarProps {
  prompts: Prompt[];
  activePromptId: number;
  onSelectPrompt: (id: number) => void;
  activeView: string;
  onSelectView: (view: string) => void;
  onNewPrompt: () => void;
  uiMode: "advanced" | "wizard";
  onToggleMode: () => void;
  isAuthenticated: boolean;
}

const NAV_ITEMS_ADVANCED = [
  { id: "editor", label: "Prompt Editor", icon: FileText },
  { id: "versions", label: "Version History", icon: GitBranch, gated: true },
  { id: "testing", label: "Input / Output", icon: FlaskConical },
  { id: "types", label: "Type Checking", icon: Shield },
  { id: "flows", label: "Flow Builder", icon: Workflow },
  { id: "model", label: "Model Preview", icon: Cpu },
  { id: "export", label: "Export / Publish", icon: Code2 },
  { id: "audit", label: "Audit Log", icon: ScrollText, gated: true },
] as const;

const NAV_ITEMS_WIZARD = [
  { id: "wizard", label: "Prompt Wizard", icon: Sparkles },
  { id: "versions", label: "Version History", icon: GitBranch, gated: true },
  { id: "testing", label: "Input / Output", icon: FlaskConical },
  { id: "types", label: "Type Checking", icon: Shield },
  { id: "flows", label: "Flow Builder", icon: Workflow },
  { id: "model", label: "Model Preview", icon: Cpu },
  { id: "export", label: "Export / Publish", icon: Code2 },
  { id: "audit", label: "Audit Log", icon: ScrollText, gated: true },
] as const;

function StatusIcon({ status }: { status: string }) {
  if (status === "published") return <CheckCircle2 className="w-3 h-3 text-emerald-500" />;
  if (status === "draft") return <AlertTriangle className="w-3 h-3 text-amber-500" />;
  return <Globe className="w-3 h-3 text-muted-foreground" />;
}

export function AppSidebar({
  prompts, activePromptId, onSelectPrompt, activeView, onSelectView, onNewPrompt,
  uiMode, onToggleMode, isAuthenticated,
}: AppSidebarProps) {
  const { theme, toggleTheme } = useTheme();
  const [promptsOpen, setPromptsOpen] = useState(true);
  const navItems = uiMode === "wizard" ? NAV_ITEMS_WIZARD : NAV_ITEMS_ADVANCED;

  return (
    <aside
      className="w-64 h-screen flex flex-col border-r border-border bg-sidebar text-sidebar-foreground shrink-0"
      data-testid="app-sidebar"
    >
      {/* Brand header */}
      <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-sidebar-border">
        <AiGovOpsLogo className="w-7 h-7 text-primary" />
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-semibold tracking-tight leading-tight truncate">
            Prompt Studio
          </span>
          <span className="text-[11px] text-muted-foreground leading-tight">
            AiGovOps Foundation
          </span>
        </div>
      </div>

      {/* Mode toggle */}
      <div className="px-3 py-2 border-b border-sidebar-border">
        <button
          onClick={onToggleMode}
          className="w-full flex items-center justify-between px-2.5 py-2 rounded-md bg-muted/50 hover:bg-muted transition-colors"
          data-testid="btn-mode-toggle"
        >
          <div className="flex items-center gap-2">
            {uiMode === "wizard" ? (
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            ) : (
              <Code2 className="w-3.5 h-3.5 text-primary" />
            )}
            <span className="text-[12px] font-medium">
              {uiMode === "wizard" ? "Wizard Mode" : "Advanced Mode"}
            </span>
          </div>
          <Badge variant="outline" className="text-[9px] px-1.5">
            Switch
          </Badge>
        </button>
      </div>

      <ScrollArea className="flex-1 custom-scrollbar">
        {/* Navigation */}
        <div className="px-2 py-2">
          <p className="px-2 py-1.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
            Workspace
          </p>
          <nav className="space-y-0.5">
            {navItems.map((item) => {
              const isGated = "gated" in item && item.gated && !isAuthenticated;
              return (
                <button
                  key={item.id}
                  data-testid={`nav-${item.id}`}
                  onClick={() => onSelectView(item.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 text-sm rounded-md transition-colors ${
                    activeView === item.id
                      ? "bg-primary/10 text-primary font-medium"
                      : isGated
                        ? "text-sidebar-foreground/40 hover:bg-sidebar-accent/50"
                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span className="truncate flex-1">{item.label}</span>
                  {isGated && <Lock className="w-3 h-3 text-muted-foreground/50" />}
                </button>
              );
            })}
          </nav>
        </div>

        <Separator className="my-1" />

        {/* Prompts list */}
        <div className="px-2 py-2">
          <Collapsible open={promptsOpen} onOpenChange={setPromptsOpen}>
            <CollapsibleTrigger className="w-full flex items-center justify-between px-2 py-1.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors">
              <span>Prompts</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${promptsOpen ? "" : "-rotate-90"}`} />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="space-y-0.5 mt-1">
                {prompts.map((prompt) => (
                  <button
                    key={prompt.id}
                    data-testid={`prompt-item-${prompt.id}`}
                    onClick={() => onSelectPrompt(prompt.id)}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 text-sm rounded-md transition-colors text-left ${
                      activePromptId === prompt.id
                        ? "bg-primary/10 text-primary"
                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent"
                    }`}
                  >
                    <StatusIcon status={prompt.status} />
                    <span className="truncate flex-1 text-[13px]">{prompt.name}</span>
                  </button>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start gap-2 text-muted-foreground text-[13px]"
                  onClick={onNewPrompt}
                  data-testid="btn-new-prompt"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Prompt
                </Button>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </ScrollArea>

      {/* Footer controls */}
      <div className="px-3 py-2 border-t border-sidebar-border">
        <Link href="/donate" data-testid="link-donate">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-[13px] text-muted-foreground hover:text-primary mb-1"
          >
            <Heart className="w-3.5 h-3.5" />
            Support AiGovOps
          </Button>
        </Link>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-dot" />
            <span className="text-[11px] text-muted-foreground">Studio Active</span>
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={toggleTheme}
                data-testid="btn-theme-toggle"
              >
                {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
              Switch to {theme === "dark" ? "light" : "dark"} mode
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </aside>
  );
}
