import { AppSidebar } from "@/components/app-sidebar";
import { PromptEditor } from "@/components/prompt-editor";
import { VersionHistory } from "@/components/version-history";
import { TestingPanel } from "@/components/testing-panel";
import { TypeChecking } from "@/components/type-checking";
import { FlowBuilder } from "@/components/flow-builder";
import { ModelPreview } from "@/components/model-preview";
import { ExportPublish } from "@/components/export-publish";
import { useAppStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { useCallback } from "react";

export default function StudioPage() {
  const store = useAppStore();
  const { toast } = useToast();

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
    toast({ title: "Prompt created", description: `"${name}" has been added.` });
  }, [store, toast]);

  const handleCommit = useCallback(
    (version: any) => {
      store.addVersion(version);
      toast({
        title: "Version committed",
        description: `${version.version}: ${version.message}`,
      });
    },
    [store, toast]
  );

  const renderPanel = () => {
    switch (store.activeView) {
      case "editor":
        return (
          <PromptEditor
            prompt={store.activePrompt}
            onUpdate={store.updatePrompt}
            onCommit={handleCommit}
            versions={store.promptVersions}
          />
        );
      case "versions":
        return (
          <VersionHistory
            versions={store.promptVersions}
            currentContent={store.activePrompt.currentContent}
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
      />
      <main className="flex-1 flex flex-col overflow-hidden">
        {renderPanel()}
      </main>
    </div>
  );
}
