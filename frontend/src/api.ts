
import { getToken } from "./storage";

export type Impact = "critical" | "serious" | "moderate" | "minor";

export type Audit = {
  id: string;
  url: string;
  status: "Pending" | "Running" | "Completed" | "Failed";
  error_message: string | null;
  page_title: string | null;
  axe_version: string | null;
  created_at: string;
  completed_at: string | null;
  expires_at: string;
  total_findings: number;
  reviewed_findings: number;
  counts_by_impact: Record<Impact, number>;
  final_report_unlocked: boolean;
  reports: { id: string; type: "initial" | "final"; created_at: string }[];
};

export type FindingSummary = {
  id: string;
  rule_id: string;
  category: string;
  impact: Impact;
  wcag_criteria: string;
  help_text: string;
  selector: string;
  needs_human_review: boolean;
  review_status: string;
};

export type AIAssessment = {
  id: string; verdict: string; explanation: string; suggested_alt: string | null;
  confidence: number; provider: string; model: string; created_at: string;
};
export type AIRecommendation = {
  id: string; explanation: string; suggested_html: string; confidence: number;
  provider: string; model: string; created_at: string;
};
export type Review = { id: string; decision: string; note: string | null; edited_text: string | null; created_at: string };

export type FindingDetail = FindingSummary & {
  audit_id: string;
  description: string;
  help_url: string;
  html_snippet: string;
  image_url: string | null;
  alt_text: string | null;
  ai_assessments: AIAssessment[];
  ai_recommendations: AIRecommendation[];
  reviews: Review[];
};

export type PublicConfig = {
  payments_enabled: boolean;
  ai_provider: string;
  final_report_price_cents: number;
  final_report_currency: string;
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, auditId: string | null, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = auditId ? getToken(auditId) : null;
  if (token) headers["X-Audit-Token"] = token;
  let response: Response;
  try {
    response = await fetch(`/api${path}`, { ...options, headers });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Is the back end running?");
  }
  if (!response.ok) {
    let message = "Something went wrong. Please try again.";
    try {
      const body = await response.json();
      if (typeof body.detail === "string") message = body.detail;
    } catch { /* keep default */ }
    throw new ApiError(response.status, message);
  }
  return response.json() as Promise<T>;
}

export const api = {
  config: () => request<PublicConfig>("/config", null),
  createAudit: (url: string) =>
    request<{ audit_id: string; token: string; status: string }>("/audits", null, {
      method: "POST", body: JSON.stringify({ url }),
    }),
  getAudit: (auditId: string) => request<Audit>(`/audits/${auditId}`, auditId),
  listFindings: (auditId: string, filters: Record<string, string>) => {
    const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString();
    return request<{ findings: FindingSummary[]; categories: string[] }>(
      `/audits/${auditId}/findings${qs ? `?${qs}` : ""}`, auditId);
  },
  getFinding: (auditId: string, findingId: string) => request<FindingDetail>(`/findings/${findingId}`, auditId),
  assessAltText: (auditId: string, findingId: string) =>
    request<AIAssessment>(`/findings/${findingId}/ai-assessment`, auditId, { method: "POST" }),
  suggestFix: (auditId: string, findingId: string) =>
    request<AIRecommendation>(`/findings/${findingId}/ai-fix`, auditId, { method: "POST" }),
  addReview: (auditId: string, findingId: string, body: { decision: string; note?: string; edited_text?: string }) =>
    request<Review>(`/findings/${findingId}/reviews`, auditId, { method: "POST", body: JSON.stringify(body) }),
  createReport: (auditId: string, type: "initial" | "final") =>
    request<{ id: string; type: string }>(`/audits/${auditId}/reports`, auditId, {
      method: "POST", body: JSON.stringify({ type }),
    }),
  rescan: (auditId: string) =>
    request<{ audit_id: string; token: string }>(`/audits/${auditId}/rescan`, auditId, { method: "POST" }),
  checkout: (auditId: string) =>
    request<{ checkout_url: string }>(`/audits/${auditId}/checkout`, auditId, { method: "POST" }),
};

// PDFs and CSV need the token header too, so we download them with fetch and save the file.
export async function downloadFile(auditId: string, path: string, filename: string) {
  const token = getToken(auditId);
  const response = await fetch(`/api${path}`, { headers: token ? { "X-Audit-Token": token } : {} });
  if (!response.ok) throw new ApiError(response.status, "The file could not be downloaded.");
  const blob = await response.blob();
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}