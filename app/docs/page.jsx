"use client";

import DocsContent from "./DocsContent";
import { ThemeProvider } from "./components/ThemeProvider";

/**
 * MAIN APP COMPONENT WITH ROUTING
 * Sets up React Router and defines all routes
 */
export function DocsApp() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/docs/:slug" element={<DocsContent />} />
          <Route path="/docs" element={<DocsContent />} />
          <Route path="/" element={<DocsContent />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[var(--primary-bg)]">
      <ThemeProvider>
        <DocsContent initialSlug="getting-started" />
      </ThemeProvider>
    </div>
  );
}
