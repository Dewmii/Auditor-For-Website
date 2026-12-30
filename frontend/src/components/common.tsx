// Small reusable pieces used on many pages.
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import type { Impact } from "../api";
import { saveToken } from "../storage";

// Status shown as text AND colour, never colour alone.
export function StatusBadge({ status }: { status: string }) {
  const tone = { Pending: "neutral", Running: "info", Completed: "good", Failed: "bad" }[status] ?? "neutral";
  return <span className={`badge badge-${tone}`}>{status}</span>;
}

export function ImpactBadge({ impact }: { impact: Impact }) {
  return <span className={`badge impact-${impact}`}>{impact[0].toUpperCase() + impact.slice(1)}</span>;
}

// Every AI result carries this label (FR-05, FR-06).
export function AiLabel() {
  return <p className="ai-label">AI suggestion – not verified. A reviewer must confirm it.</p>;
}

// Shown on every report screen (FR-08, R13).
export function Disclaimer() {
  return (
    <p className="disclaimer">
      <strong>Important:</strong> This report does not certify WCAG compliance. Automated testing covers only part of
      WCAG 2.1, and AI suggestions are not verified unless a reviewer decision is shown.
    </p>
  );
}

export function ErrorMessage({ message }: { message: string | null }) {
  if (!message) return null;
  return <p className="error" role="alert">{message}</p>;
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return <p className="muted" role="status">{label}</p>;
}

// If the page was opened from a private link (…?t=TOKEN), save the token and remove it from the address bar.
export function useTokenFromLink(auditId: string | undefined) {
  const [params, setParams] = useSearchParams();
  useEffect(() => {
    const token = params.get("t");
    if (auditId && token) {
      saveToken(auditId, token);
      params.delete("t");
      setParams(params, { replace: true });
    }
  }, [auditId, params, setParams]);
}