import { useState, useCallback } from "react";

export interface AuditEntry {
  id: number;
  action: string;
  detail: string;
  timestamp: string;
  user: string;
  hash: string;
}

function computeHash(entry: Omit<AuditEntry, "id" | "hash">, prevHash: string): string {
  const data = `${prevHash}|${entry.action}|${entry.detail}|${entry.timestamp}|${entry.user}`;
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(8, "0");
}

export function useAuthStore() {
  const [sessionSecret, setSessionSecret] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [pendingCode, setPendingCode] = useState<string | null>(null);
  const [codeVerified, setCodeVerified] = useState(false);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);

  const createSession = useCallback((secret: string) => {
    setSessionSecret(secret);
  }, []);

  const initiate2FA = useCallback((phone: string) => {
    setPhoneNumber(phone);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setPendingCode(code);
    return code;
  }, []);

  const verify2FA = useCallback((inputCode: string): boolean => {
    if (inputCode === pendingCode) {
      setCodeVerified(true);
      setIsAuthenticated(true);
      setPendingCode(null);
      return true;
    }
    return false;
  }, [pendingCode]);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setSessionSecret(null);
    setPhoneNumber("");
    setPendingCode(null);
    setCodeVerified(false);
  }, []);

  const addAuditEntry = useCallback((action: string, detail: string) => {
    setAuditLog((prev) => {
      const prevHash = prev.length > 0 ? prev[prev.length - 1].hash : "genesis";
      const entry: Omit<AuditEntry, "id" | "hash"> = {
        action,
        detail,
        timestamp: new Date().toISOString(),
        user: "bob",
      };
      const hash = computeHash(entry, prevHash);
      return [...prev, { ...entry, id: prev.length + 1, hash }];
    });
  }, []);

  return {
    sessionSecret,
    isAuthenticated,
    phoneNumber,
    pendingCode,
    codeVerified,
    auditLog,
    createSession,
    initiate2FA,
    verify2FA,
    logout,
    addAuditEntry,
  };
}
