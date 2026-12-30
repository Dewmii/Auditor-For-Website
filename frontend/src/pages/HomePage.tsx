// HOME PAGE — mockup pages 1, 3, 13 (Home / Configure audit) and 51 (URL validation error). FR-01.
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { ErrorMessage } from "../components/common";
import { addRecentAudit, getRecentAudits, saveToken } from "../storage";

export default function HomePage() {
  const navigate = useNavigate();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [savedLink, setSavedLink] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const recent = getRecentAudits();

  async function startAudit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!url.trim()) {
      setError("Please enter a website address, for example https://example.com.");
      return;
    }
    setBusy(true);
    try {
      const created = await api.createAudit(url.trim());
      saveToken(created.audit_id, created.token);
      addRecentAudit({ id: created.audit_id, url: url.trim(), createdAt: new Date().toISOString() });
      navigate(`/audit/${created.audit_id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function openSavedLink(event: FormEvent) {
    event.preventDefault();
    setLinkError(null);
    try {
      const link = new URL(savedLink.trim());
      const match = link.pathname.match(/^\/audit\/([0-9a-f-]{36})/);
      const token = link.searchParams.get("t");
      if (!match || !token) throw new Error();
      saveToken(match[1], token);
      navigate(`/audit/${match[1]}`);
    } catch {
      setLinkError("That does not look like a private audit link. Paste the full link you saved.");
    }
  }

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Accessibility intelligence, with a human in charge</p>
        <h1>Check a web page for accessibility problems</h1>
        <p className="lead">
          We test the page against selected WCAG 2.1 Level A and AA rules, use AI to help judge image descriptions,
          and let you confirm every finding before it goes in your report.
        </p>

        <form onSubmit={startAudit} className="card form-card" noValidate>
          <label htmlFor="url">Website address</label>
          <p id="url-hint" className="hint">Public pages only, for example https://www.example.com</p>
          <div className="row">
            <input
              id="url"
              type="url"
              inputMode="url"
              autoComplete="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              aria-describedby={error ? "url-hint url-error" : "url-hint"}
              aria-invalid={error ? true : undefined}
            />
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? "Starting…" : "Scan Website"}
            </button>
          </div>
          {error && <p id="url-error" className="error" role="alert">{error}</p>}
        </form>
      </section>

      <section className="grid-2">
        <div className="card">
          <h2>Open a saved audit</h2>
          <p className="muted">No account needed. Paste the private link you saved earlier.</p>
          <form onSubmit={openSavedLink} noValidate>
            <label htmlFor="saved-link">Private audit link</label>
            <div className="row">
              <input id="saved-link" type="url" value={savedLink} onChange={(e) => setSavedLink(e.target.value)} />
              <button type="submit" className="btn">Open</button>
            </div>
            <ErrorMessage message={linkError} />
          </form>
        </div>

        <div className="card">
          <h2>Recent audits on this device</h2>
          {recent.length === 0 ? (
            <p className="muted">No audits yet. Your audits will appear here.</p>
          ) : (
            <ul className="plain-list">
              {recent.map((a) => (
                <li key={a.id}>
                  <Link to={`/audit/${a.id}`}>{a.url}</Link>
                  <span className="muted"> · {new Date(a.createdAt).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}