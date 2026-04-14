import { Component, type ReactNode, type ErrorInfo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
  children: ReactNode;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log safely — never expose raw stack traces to end users
    if (import.meta.env.DEV) {
      console.error("[ErrorBoundary]", error, errorInfo.componentStack);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center p-8 h-full" data-testid="error-boundary-fallback">
          <Card className="max-w-md w-full">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Something went wrong</h3>
                  <p className="text-[12px] text-muted-foreground mt-0.5">
                    {this.props.fallbackMessage || "An unexpected error occurred in this panel."}
                  </p>
                </div>
              </div>
              {import.meta.env.DEV && this.state.error && (
                <pre className="text-[11px] text-destructive bg-destructive/5 rounded p-2 mt-2 overflow-auto max-h-32 font-mono">
                  {this.state.error.message}
                </pre>
              )}
              <Button
                variant="secondary"
                size="sm"
                className="mt-4 gap-1.5"
                onClick={this.handleReset}
                data-testid="btn-error-retry"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
