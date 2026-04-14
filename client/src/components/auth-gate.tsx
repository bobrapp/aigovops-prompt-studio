import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Shield, Lock, Phone, KeyRound, CheckCircle2, MessageSquare, LogOut } from "lucide-react";

interface AuthGateProps {
  isAuthenticated: boolean;
  sessionSecret: string | null;
  pendingCode: string | null;
  onCreateSession: (secret: string) => void;
  onInitiate2FA: (phone: string) => string;
  onVerify2FA: (code: string) => boolean;
  onLogout: () => void;
  onAuditEntry: (action: string, detail: string) => void;
  children: React.ReactNode;
}

export function AuthGate({
  isAuthenticated,
  sessionSecret,
  pendingCode,
  onCreateSession,
  onInitiate2FA,
  onVerify2FA,
  onLogout,
  onAuditEntry,
  children,
}: AuthGateProps) {
  const { toast } = useToast();
  const [step, setStep] = useState<"secret" | "phone" | "code">("secret");
  const [secretInput, setSecretInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);

  if (isAuthenticated) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between px-5 py-2 border-b border-border bg-emerald-500/5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span className="text-[13px] text-emerald-600 dark:text-emerald-400 font-medium">
              Authenticated Session
            </span>
            <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
              Verified
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-[12px] gap-1.5 text-muted-foreground"
            onClick={() => {
              onLogout();
              toast({ title: "Session ended", description: "You have been logged out." });
            }}
            data-testid="btn-logout"
          >
            <LogOut className="w-3 h-3" />
            End Session
          </Button>
        </div>
        {children}
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center p-6 bg-background" data-testid="auth-gate">
      <Card className="w-full max-w-md p-6 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <h2 className="text-lg font-semibold">Secure Access Required</h2>
          <p className="text-[13px] text-muted-foreground leading-relaxed">
            Version history and immutable audit logs are protected. Create a session secret and verify via SMS to access these governance features.
          </p>
        </div>

        {/* Progress steps */}
        <div className="flex items-center justify-center gap-2">
          {[
            { key: "secret", label: "Secret", icon: KeyRound },
            { key: "phone", label: "Phone", icon: Phone },
            { key: "code", label: "Verify", icon: MessageSquare },
          ].map((s, i) => (
            <div key={s.key} className="flex items-center gap-2">
              {i > 0 && <div className={`w-8 h-px ${step === s.key || (step === "code" && s.key === "phone") || (step === "code" && s.key === "secret") || (step === "phone" && s.key === "secret") ? "bg-primary" : "bg-border"}`} />}
              <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-medium ${
                step === s.key ? "bg-primary/10 text-primary" :
                ((step === "phone" && s.key === "secret") || (step === "code" && (s.key === "secret" || s.key === "phone")))
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-muted-foreground"
              }`}>
                <s.icon className="w-3 h-3" />
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {step === "secret" && (
          <div className="space-y-4">
            <div>
              <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">
                Session Secret
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="Create a memorable passphrase..."
                  value={secretInput}
                  onChange={(e) => setSecretInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && secretInput.trim().length >= 6) {
                      onCreateSession(secretInput.trim());
                      onAuditEntry("session_created", "Session secret established");
                      setStep("phone");
                    }
                  }}
                  className="pl-10 h-10"
                  data-testid="input-session-secret"
                />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5">
                Minimum 6 characters. This passphrase protects access to audit logs and version history.
              </p>
            </div>
            <Button
              className="w-full h-10 gap-2"
              disabled={secretInput.trim().length < 6}
              onClick={() => {
                onCreateSession(secretInput.trim());
                onAuditEntry("session_created", "Session secret established");
                setStep("phone");
              }}
              data-testid="btn-set-secret"
            >
              <KeyRound className="w-4 h-4" />
              Set Session Secret
            </Button>
          </div>
        )}

        {step === "phone" && (
          <div className="space-y-4">
            <div>
              <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">
                Phone Number for SMS Verification
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && phoneInput.trim().length >= 10) {
                      const code = onInitiate2FA(phoneInput.trim());
                      setGeneratedCode(code);
                      onAuditEntry("2fa_initiated", `SMS code sent to ${phoneInput.trim().slice(0, 3)}***`);
                      setStep("code");
                    }
                  }}
                  className="pl-10 h-10"
                  data-testid="input-phone-number"
                />
              </div>
            </div>
            <Button
              className="w-full h-10 gap-2"
              disabled={phoneInput.trim().length < 10}
              onClick={() => {
                const code = onInitiate2FA(phoneInput.trim());
                setGeneratedCode(code);
                onAuditEntry("2fa_initiated", `SMS code sent to ${phoneInput.trim().slice(0, 3)}***`);
                setStep("code");
              }}
              data-testid="btn-send-code"
            >
              <MessageSquare className="w-4 h-4" />
              Send Verification Code
            </Button>
          </div>
        )}

        {step === "code" && (
          <div className="space-y-4">
            {/* Demo banner showing the code */}
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-4 py-3">
              <p className="text-[12px] text-amber-600 dark:text-amber-400 font-medium">
                Demo Mode — SMS Simulated
              </p>
              <p className="text-[11px] text-amber-600/80 dark:text-amber-400/80 mt-0.5">
                Your verification code is: <span className="font-mono font-bold text-[13px]" data-testid="text-demo-code">{generatedCode}</span>
              </p>
            </div>

            <div>
              <label className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">
                Enter 6-Digit Code
              </label>
              <Input
                type="text"
                maxLength={6}
                placeholder="000000"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && codeInput.length === 6) {
                    const ok = onVerify2FA(codeInput);
                    if (ok) {
                      onAuditEntry("2fa_verified", "SMS verification completed successfully");
                      toast({ title: "Access granted", description: "You now have access to version history and audit logs." });
                    } else {
                      toast({ title: "Invalid code", description: "Please check the code and try again.", variant: "destructive" });
                    }
                  }
                }}
                className="h-12 text-center text-xl font-mono tracking-[0.3em]"
                data-testid="input-verify-code"
              />
            </div>
            <Button
              className="w-full h-10 gap-2"
              disabled={codeInput.length !== 6}
              onClick={() => {
                const ok = onVerify2FA(codeInput);
                if (ok) {
                  onAuditEntry("2fa_verified", "SMS verification completed successfully");
                  toast({ title: "Access granted", description: "You now have access to version history and audit logs." });
                } else {
                  toast({ title: "Invalid code", description: "Please check the code and try again.", variant: "destructive" });
                }
              }}
              data-testid="btn-verify-code"
            >
              <CheckCircle2 className="w-4 h-4" />
              Verify and Access
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-[12px] text-muted-foreground"
              onClick={() => {
                const code = onInitiate2FA(phoneInput.trim());
                setGeneratedCode(code);
                setCodeInput("");
                toast({ title: "New code sent", description: "A new verification code has been generated." });
              }}
              data-testid="btn-resend-code"
            >
              Resend Code
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
