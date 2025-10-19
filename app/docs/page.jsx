"use client";

import DocsContent from "./DocsContent";

/**
 * MAIN APP COMPONENT WITH ROUTING
 * Sets up React Router and defines all routes
 */
export function DocsApp() {
  return (
    <Router>
      <Routes>
        <Route path="/docs/:slug" element={<DocsContent />} />
        <Route path="/docs" element={<DocsContent />} />
        <Route path="/" element={<DocsContent />} />
      </Routes>
    </Router>
  );
}



export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[var(--primary-bg)]">
      <DocsContent initialSlug="getting-started" />
    </div>
  );
}
