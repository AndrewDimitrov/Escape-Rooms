"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DocsSidebar from "./DocsSidebar";
import DocsContent from "./DocsContent";
import { ChevronRight } from "lucide-react";
import { useSidebar } from "./SidebarContext";

export default function DocsLayout({ currentSlug, doc, navigationTree }) {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { openCategories, toggleCategory } = useSidebar();

  const handleNavigate = (slug) => {
    // Close mobile sidebar
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }

    router.push(`/docs/${slug}`);
  };

  return (
    <div className="flex h-screen bg-[var(--primary-bg)]">
      <DocsSidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        currentSlug={currentSlug}
        navigationTree={navigationTree}
        openCategories={openCategories}
        toggleCategory={toggleCategory}
        onNavigate={handleNavigate}
      />

      {/* Mobile Overlay */}
      <div
        className={`fixed inset-0 bg-black/60 z-40 lg:hidden transition-opacity duration-300 backdrop-blur-sm ${
          isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-[var(--primary-bg)]">
        {/* Mobile Header */}
        <div className="lg:hidden sticky top-0 z-30 bg-[var(--primary-bg)] border-b-2 border-[var(--primary-border-color)] px-6 py-4 shadow-md">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-2.5 rounded-lg bg-[var(--primary-bg)] text-[var(--components-main-color)] border-2 border-[var(--primary-border-color)] hover:scale-105 transition-transform cursor-pointer"
          >
            <ChevronRight size={20} strokeWidth={2.5} />
          </button>
        </div>

        <DocsContent doc={doc} onNavigate={handleNavigate} />
      </div>
    </div>
  );
}
