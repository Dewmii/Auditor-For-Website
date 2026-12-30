export type RecentAudit = { id: string; url: string; createdAt: string };

const TOKEN_PREFIX = "audit-token:";
const RECENT_KEY = "recent-audits";

export function saveToken(auditId: string, token: string) {
  try { localStorage.setItem(TOKEN_PREFIX + auditId, token); } catch { /* ignore */ }
}

export function getToken(auditId: string): string | null {
  try { return localStorage.getItem(TOKEN_PREFIX + auditId); } catch { return null; }
}

export function getRecentAudits(): RecentAudit[] {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); } catch { return []; }
}

export function addRecentAudit(audit: RecentAudit) {
  const list = [audit, ...getRecentAudits().filter((a) => a.id !== audit.id)].slice(0, 10);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch { /* ignore */ }
}

export function privateLink(auditId: string, token: string) {
  return `${window.location.origin}/audit/${auditId}?t=${encodeURIComponent(token)}`;
}