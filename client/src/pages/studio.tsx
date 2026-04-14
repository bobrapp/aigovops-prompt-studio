import { AppSidebar } from "@/components/app-sidebar";
import { PromptEditor } from "@/components/prompt-editor";
import { VersionHistory } from "@/components/version-history";
import { TestingPanel } from "@/components/testing-panel";
import { TypeChecking } from "@/components/type-checking";
import { FlowBuilder } from "@/components/flow-builder";
import { ModelPreview } from "@/components/model-preview";
import { ExportPublish } from "@/components/export-publish";
import { WizardUI } from "@/components/wizard-ui";
import { AuthGate } from "@/components/auth-gate";
import { AuditLog } from "@/components/audit-log";
import { ErrorBoundary } from "@/components/error-boundary";
import { useAppStore } from "@/lib/store";
import { useAuthStore } from "@/lib/auth-store";
import { useToast } from "@/hooks/use-toast";
import { useCallback, useState } from "react";
import type { PromptVersion } from "@shared/schema";

export default function StudioPage() {
  const store = useAppStore();
  const auth = useAuthStore();
  const { toast } = useToast();
  const [uiMode, setUiMode] = useState<"advanced" | "wizard">("advanced");

  const handleNewPrompt = useCallback(() => {
    const name = `New Prompt ${store.prompts.length + 1}`;
    store.addPrompt({
      name,
      description: "",
      currentContent: "# Enter your prompt here\n\nUse {{variable}} syntax for input variables.",
      systemPrompt: "",
      model: "gpt-4o",
      temperature: "0.7",
      maxTokens: 2048,
      inputSchema: "{}",
      outputSchema: "{}",
      status: "draft",
      tags: "[]",
    });
    auth.addAuditEntry("prompt_created", `Created "${name}"`);
    toast({ title: "Prompt created", description: `"${name}" has been added.` });
  }, [store, auth, toast]);

  const handleCommit = useCallback(
    (version: Omit<PromptVersion, "id">) => {
      store.addVersion(version);
      auth.addAuditEntry("version_committed", `${version.version}: ${version.message}`);
      toast({
        title: "Version committed",
        description: `${version.version}: ${version.message}`,
      });
    },
    [store, auth, toast]
  );

  const toggleMode = useCallback(() => {
    setUiMode((prev) => {
      const next = prev === "advanced" ? "wizard" : "advanced";
      // Switch to the appropriate default view
      if (next === "wizard") {
        store.setActiveView("wizard");
      } else {
        store.setActiveView("editor");
      }
      return next;
    });
  }, [store]);

  const renderPanel = () => {
    const view = store.activeView;

    // Gated views requiring authentication
    if (view === "versions" || view === "audit") {
      const panelContent = view === "versions" ? (
        <VersionHistory
          versions={store.promptVersions}
          currentContent={store.activePrompt.currentContent}
        />
      ) : (
        <AuditLog entries={auth.auditLog} />
      );

      return (
        <ErrorBoundary key={view} fallbackMessage={`An error occurred in the ${view} panel.`}>
          <AuthGate
            isAuthenticated={auth.isAuthenticated}
            sessionSecret={auth.sessionSecret}
            pendingCode={auth.pendingCode}
            onCreateSession={auth.createSession}
            onInitiate2FA={auth.initiate2FA}
            onVerify2FA={auth.verify2FA}
            onLogout={auth.logout}
            onAuditEntry={auth.addAuditEntry}
          >
            {panelContent}
          </AuthGate>
        </ErrorBoundary>
      );
    }

    const panelContent = (() => {
      switch (view) {
        case "wizard":
          return (
            <WizardUI
              prompt={store.activePrompt}
              onUpdate={store.updatePrompt}
              onCommit={handleCommit}
              onAddPrompt={store.addPrompt}
              versions={store.promptVersions}
              onAuditEntry={auth.addAuditEntry}
            />
          );
        case "editor":
          return (
            <PromptEditor
              prompt={store.activePrompt}
              onUpdate={store.updatePrompt}
              onCommit={handleCommit}
              versions={store.promptVersions}
            />
          );
        case "testing":
          return (
            <TestingPanel
              prompt={store.activePrompt}
              testRuns={store.promptTestRuns}
              onAddRun={store.addTestRun}
            />
          );
        case "types":
          return (
            <TypeChecking
              prompt={store.activePrompt}
              onUpdate={store.updatePrompt}
            />
          );
        case "flows":
          return (
            <FlowBuilder
              flows={store.flows}
              prompts={store.prompts}
              onUpdateFlow={store.updateFlow}
            />
          );
        case "model":
          return <ModelPreview prompt={store.activePrompt} />;
        case "export":
          return (
            <ExportPublish
              prompt={store.activePrompt}
              versions={store.promptVersions}
            />
          );
        default:
          return null;
      }
    })();

    return (
      <ErrorBoundary
        key={view}
        fallbackMessage={`An error occurred in the ${view} panel.`}
      >
        {panelContent}
      </ErrorBoundary>
    );
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <AppSidebar
        prompts={store.prompts}
        activePromptId={store.activePromptId}
        onSelectPrompt={(id) => {
          store.setActivePromptId(id);
        }}
        activeView={store.activeView}
        onSelectView={store.setActiveView}
        onNewPrompt={handleNewPrompt}
        uiMode={uiMode}
        onToggleMode={toggleMode}
        isAuthenticated={auth.isAuthenticated}
      />
      <main className="flex-1 flex flex-col overflow-hidden">
        {renderPanel()}
      </main>
    </div>
  );
}
