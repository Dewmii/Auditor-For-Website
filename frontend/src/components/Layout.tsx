import { ReactNode } from "react";
import { Link } from "react-router-dom";

// Shared header and footer for every page. The skip link lets keyboard users jump to the content.
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label="AccessGuard AI home">
            <span className="brand-mark" aria-hidden="true">AG</span>
            <span>AccessGuard AI</span>
          </Link>
          <nav aria-label="Main">
            <Link to="/">New audit</Link>
          </nav>
        </div>
      </header>
      <main id="main" className="container" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="container">
          <p>AccessGuard AI is a student prototype (NIT3003/NIT3004, Group 06). Results do not certify WCAG compliance.</p>
        </div>
      </footer>
    </>
  );
}