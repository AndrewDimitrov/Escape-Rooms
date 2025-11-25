"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DocsSidebar from "./DocsSidebar";
import DocsContent from "./DocsContent";
import { ChevronRight } from "lucide-react";

export default function DocsLayout({ currentSlug, doc, navigationTree }) {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [openCategories, setOpenCategories] = useState({ Integrations: true });

  const toggleCategory = (category) => {
    setOpenCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const handleNavigate = (slugOrTitle) => {
    console.log("Navigate called with:", slugOrTitle);

    // Close mobile sidebar
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }

    // If it's a slug, navigate directly
    if (
      slugOrTitle.includes("/") ||
      slugOrTitle === "getting-started" ||
      slugOrTitle === "integrations" ||
      slugOrTitle === "add-game" ||
      slugOrTitle === "troubleshooting"
    ) {
      console.log("Navigating to:", `/docs/${slugOrTitle}`);
      router.push(`/docs/${slugOrTitle}`);
      return;
    }

    // If it's a title from breadcrumb, find the slug
    const findSlugByTitle = (title) => {
      for (const item of navigationTree) {
        if (item.title === title) return item.slug;
        if (item.children) {
          for (const child of item.children) {
            if (child.title === title) return child.slug;
          }
        }
      }
      return null;
    };

    const slug = findSlugByTitle(slugOrTitle);
    console.log("Found slug:", slug);
    if (slug) {
      router.push(`/docs/${slug}`);
    }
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
