import { useState, useRef, useCallback, useEffect } from "react";
import type { Flow, Prompt } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Workflow, Plus, Trash2, Play, ArrowRight, FileInput,
  FileOutput, GitBranch, MessageSquare, Grip
} from "lucide-react";

interface FlowBuilderProps {
  flows: Flow[];
  prompts: Prompt[];
  onUpdateFlow: (id: number, updates: Partial<Flow>) => void;
}

interface FlowNode {
  id: string;
  type: "input" | "output" | "prompt" | "condition";
  label: string;
  x: number;
  y: number;
  config: Record<string, any>;
}

interface FlowEdge {
  from: string;
  to: string;
  label?: string;
}

function nodeIcon(type: string) {
  switch (type) {
    case "input": return <FileInput className="w-4 h-4" />;
    case "output": return <FileOutput className="w-4 h-4" />;
    case "prompt": return <MessageSquare className="w-4 h-4" />;
    case "condition": return <GitBranch className="w-4 h-4" />;
    default: return null;
  }
}

function nodeColor(type: string) {
  switch (type) {
    case "input": return "border-blue-500/50 bg-blue-500/5 dark:bg-blue-500/10";
    case "output": return "border-emerald-500/50 bg-emerald-500/5 dark:bg-emerald-500/10";
    case "prompt": return "border-primary/50 bg-primary/5 dark:bg-primary/10";
    case "condition": return "border-amber-500/50 bg-amber-500/5 dark:bg-amber-500/10";
    default: return "border-border";
  }
}

function nodeTextColor(type: string) {
  switch (type) {
    case "input": return "text-blue-600 dark:text-blue-400";
    case "output": return "text-emerald-600 dark:text-emerald-400";
    case "prompt": return "text-primary";
    case "condition": return "text-amber-600 dark:text-amber-400";
    default: return "";
  }
}

export function FlowBuilder({ flows, prompts, onUpdateFlow }: FlowBuilderProps) {
  const [activeFlowId, setActiveFlowId] = useState(flows[0]?.id || 0);
  const activeFlow = flows.find((f) => f.id === activeFlowId);

  const nodes: FlowNode[] = (() => {
    if (!activeFlow) return [];
    try {
      const parsed = JSON.parse(activeFlow.nodes);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })();

  const edges: FlowEdge[] = (() => {
    if (!activeFlow) return [];
    try {
      const parsed = JSON.parse(activeFlow.edges);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })();

  const canvasRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const updateNodes = useCallback(
    (newNodes: FlowNode[]) => {
      if (activeFlow) {
        onUpdateFlow(activeFlow.id, { nodes: JSON.stringify(newNodes) });
      }
    },
    [activeFlow, onUpdateFlow]
  );

  const updateEdges = useCallback(
    (newEdges: FlowEdge[]) => {
      if (activeFlow) {
        onUpdateFlow(activeFlow.id, { edges: JSON.stringify(newEdges) });
      }
    },
    [activeFlow, onUpdateFlow]
  );

  const addNode = useCallback(
    (type: FlowNode["type"]) => {
      const id = `n${Date.now()}`;
      const newNode: FlowNode = {
        id,
        type,
        label: type.charAt(0).toUpperCase() + type.slice(1),
        x: 100 + Math.random() * 200,
        y: 80 + Math.random() * 150,
        config: {},
      };
      updateNodes([...nodes, newNode]);
    },
    [nodes, updateNodes]
  );

  const removeNode = useCallback(
    (nodeId: string) => {
      updateNodes(nodes.filter((n) => n.id !== nodeId));
      updateEdges(edges.filter((e) => e.from !== nodeId && e.to !== nodeId));
    },
    [nodes, edges, updateNodes, updateEdges]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, nodeId: string) => {
      const node = nodes.find((n) => n.id === nodeId);
      if (!node || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      setDragging(nodeId);
      setDragOffset({
        x: e.clientX - rect.left - node.x,
        y: e.clientY - rect.top - node.y,
      });
    },
    [nodes]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!dragging || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const x = Math.max(0, e.clientX - rect.left - dragOffset.x);
      const y = Math.max(0, e.clientY - rect.top - dragOffset.y);
      updateNodes(nodes.map((n) => (n.id === dragging ? { ...n, x, y } : n)));
    },
    [dragging, dragOffset, nodes, updateNodes]
  );

  const handleMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  // SVG edges
  const edgePaths = edges.map((edge) => {
    const from = nodes.find((n) => n.id === edge.from);
    const to = nodes.find((n) => n.id === edge.to);
    if (!from || !to) return null;
    const fx = from.x + 90;
    const fy = from.y + 25;
    const tx = to.x;
    const ty = to.y + 25;
    const mx = (fx + tx) / 2;
    return {
      ...edge,
      path: `M ${fx} ${fy} C ${mx} ${fy}, ${mx} ${ty}, ${tx} ${ty}`,
      labelX: mx,
      labelY: (fy + ty) / 2 - 8,
    };
  });

  return (
    <div className="flex h-full" data-testid="flow-builder">
      {/* Toolbar */}
      <div className="w-56 border-r border-border flex flex-col bg-card/30">
        <div className="px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Workflow className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-semibold">Flow Builder</h2>
          </div>
        </div>

        <div className="px-3 py-3 space-y-1">
          <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider px-1 mb-2">
            Add Node
          </p>
          {(["input", "prompt", "condition", "output"] as const).map((type) => (
            <Button
              key={type}
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2 text-[13px] h-8"
              onClick={() => addNode(type)}
              data-testid={`btn-add-${type}`}
            >
              {nodeIcon(type)}
              <span className="capitalize">{type}</span>
            </Button>
          ))}
        </div>

        <div className="px-3 py-3 border-t border-border">
          <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider px-1 mb-2">
            Flow Details
          </p>
          {activeFlow && (
            <div className="space-y-2">
              <div className="text-[12px]">
                <span className="text-muted-foreground">Name: </span>
                <span className="font-medium">{activeFlow.name}</span>
              </div>
              <div className="text-[12px]">
                <span className="text-muted-foreground">Nodes: </span>
                <Badge variant="secondary" className="text-[10px]">{nodes.length}</Badge>
              </div>
              <div className="text-[12px]">
                <span className="text-muted-foreground">Edges: </span>
                <Badge variant="secondary" className="text-[10px]">{edges.length}</Badge>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative overflow-hidden bg-background">
        {/* Grid background */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle, hsl(var(--border)) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div
          ref={canvasRef}
          className="absolute inset-0"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* SVG for edges */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <defs>
              <marker
                id="arrowhead"
                markerWidth="8"
                markerHeight="6"
                refX="8"
                refY="3"
                orient="auto"
              >
                <polygon
                  points="0 0, 8 3, 0 6"
                  fill="hsl(var(--muted-foreground))"
                  opacity="0.5"
                />
              </marker>
            </defs>
            {edgePaths.map(
              (ep, i) =>
                ep && (
                  <g key={i}>
                    <path
                      d={ep.path}
                      stroke="hsl(var(--border))"
                      strokeWidth="2"
                      fill="none"
                      markerEnd="url(#arrowhead)"
                    />
                    {ep.label && (
                      <text
                        x={ep.labelX}
                        y={ep.labelY}
                        textAnchor="middle"
                        className="text-[10px] fill-muted-foreground"
                      >
                        {ep.label}
                      </text>
                    )}
                  </g>
                )
            )}
          </svg>

          {/* Nodes */}
          {nodes.map((node) => (
            <div
              key={node.id}
              className={`flow-node absolute border-2 rounded-lg px-4 py-2.5 min-w-[180px] cursor-grab select-none ${nodeColor(node.type)} ${
                dragging === node.id ? "shadow-lg z-10 cursor-grabbing" : "shadow-sm"
              }`}
              style={{ left: node.x, top: node.y }}
              onMouseDown={(e) => handleMouseDown(e, node.id)}
              data-testid={`flow-node-${node.id}`}
            >
              <div className="flex items-center gap-2">
                <span className={nodeTextColor(node.type)}>{nodeIcon(node.type)}</span>
                <span className="text-[13px] font-medium">{node.label}</span>
                <button
                  className="ml-auto p-0.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeNode(node.id);
                  }}
                  data-testid={`btn-remove-node-${node.id}`}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <Badge variant="secondary" className="text-[9px] h-4 px-1">
                  {node.type}
                </Badge>
              </div>
            </div>
          ))}

          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Workflow className="w-10 h-10 mx-auto mb-3 opacity-20" />
                <p className="text-sm">Add nodes from the toolbar to build a flow</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
