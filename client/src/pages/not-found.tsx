import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { AiGovOpsLogo } from "@/components/aigovops-logo";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background" data-testid="page-not-found">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <div className="flex items-center mb-4 gap-3">
            <AiGovOpsLogo className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-xl font-bold text-foreground">404 Page Not Found</h1>
              <p className="text-sm text-muted-foreground">AiGovOps Prompt Studio</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <Link href="/" className="inline-block mt-4 text-sm text-primary hover:underline" data-testid="link-go-home">
            Return to Studio
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
