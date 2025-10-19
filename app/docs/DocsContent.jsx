"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SidebarItem } from "./components/SidebarItem";
import { Breadcrumb } from "./components/Breadcrumb";
import { IntegrationGrid } from "./components/IntegrationGrid";
import { ThemeToggle } from "./components/ThemeToggle";
import { ChevronLeft, ChevronRight, HelpCircle, Home } from "lucide-react";
import {
  docsContent,
  getInitialTheme,
  setTheme,
  parseContent,
} from "./content";

function DocsContent({ initialSlug }) {
  const router = useRouter();
  const pathname = usePathname();
  const [openCategories, setOpenCategories] = useState({ Integrations: true });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentTheme, setCurrentTheme] = useState("light");

  const currentSlug = pathname?.replace("/docs/", "") || initialSlug;

  useEffect(() => {
    const theme = getInitialTheme();
    setCurrentTheme(theme);
    setTheme(theme);
  }, []);

  const toggleTheme = () => {
    const newTheme = currentTheme === "light" ? "dark" : "light";
    setCurrentTheme(newTheme);
    setTheme(newTheme);
  };

  const toggleCategory = (category) => {
    setOpenCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const handleNavigate = (newSlug) => {
    router.push(`/docs/${newSlug}`);
  };

  // Get current content based on slug
  const getCurrentContent = () => {
    for (const [key, value] of Object.entries(docsContent)) {
      if (value.slug === currentSlug) return value;
      if (value.children) {
        for (const [childKey, childValue] of Object.entries(value.children)) {
          if (childValue.slug === currentSlug) return childValue;
        }
      }
    }
    return docsContent["Getting Started"];
  };

  const currentContent = getCurrentContent();
  const showIntegrationGrid =
    currentContent.isCategory && currentContent.children;

  return (
    <div className="flex h-screen bg-[var(--primary-bg)]">
      {/* Desktop Sidebar */}
      <div
        className={`${
          isSidebarOpen ? "w-72" : "w-0"
        } bg-[var(--primary-bg)] border-r-2 border-[var(--primary-border-color)] overflow-visible transition-all duration-300 flex-col relative hidden lg:flex shadow-lg`}
      >
        {isSidebarOpen && (
          <>
            <div className="px-6 py-6 border-b-2 border-[var(--primary-border-color)] bg-[var(--primary-bg)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[var(--contrast-color)] rounded-lg flex items-center justify-center shadow-md">
                  <Home
                    size={20}
                    strokeWidth={2.5}
                    className="text-[var(--primary-bg)]"
                  />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[var(--components-main-color)] tracking-tight">
                    DOCUMENTATION
                  </h2>
                  <p className="text-xs text-[var(--secondary-text)] font-medium">
                    v2.0
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 bg-[var(--primary-bg)]">
              {Object.entries(docsContent).map(([title, item]) => (
                <SidebarItem
                  key={title}
                  title={title}
                  item={item}
                  currentSlug={currentSlug}
                  onNavigate={handleNavigate}
                  openCategories={openCategories}
                  toggleCategory={toggleCategory}
                />
              ))}
            </div>

            {/* Support Button */}
            <div className="px-2 py-3 border-t border-[var(--primary-border-color)] bg-[var(--primary-bg)]">
              <a
                href="/#support"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[var(--components-main-color)] hover:bg-[var(--sidebar-hover)] transition-all group"
              >
                <HelpCircle size={18} strokeWidth={2} />
                <span className="text-sm font-medium">Support</span>
              </a>
            </div>

            <ThemeToggle
              currentTheme={currentTheme}
              toggleTheme={toggleTheme}
            />
          </>
        )}

        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute top-8 bg-[var(--primary-bg)] text-[var(--components-main-color)] p-2.5 rounded-lg border-2 border-[var(--primary-border-color)] hover:bg-[var(--secondary-bg)] transition-all duration-200 z-50 shadow-lg cursor-pointer hover:scale-105"
          style={{
            right: isSidebarOpen ? "-18px" : "auto",
            left: isSidebarOpen ? "auto" : "18px",
          }}
          aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          {isSidebarOpen ? (
            <ChevronLeft size={18} strokeWidth={2.5} />
          ) : (
            <ChevronRight size={18} strokeWidth={2.5} />
          )}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      <div
        className={`fixed inset-0 bg-black/60 z-40 lg:hidden transition-opacity duration-300 backdrop-blur-sm ${
          isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Mobile Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-72 bg-[var(--primary-bg)] border-r-2 border-[var(--primary-border-color)] z-50 transform transition-transform duration-300 lg:hidden shadow-2xl`}
        style={{
          transform: isSidebarOpen ? "translateX(0)" : "translateX(-100%)",
        }}
      >
        <div className="px-6 py-6 border-b-2 border-[var(--primary-border-color)] bg-[var(--primary-bg)] flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--contrast-color)] rounded-lg flex items-center justify-center shadow-md">
              <Home
                size={20}
                strokeWidth={2.5}
                className="text-[var(--primary-bg)]"
              />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--components-main-color)] tracking-tight">
                DOCS
              </h2>
            </div>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-2 rounded-lg hover:bg-[var(--sidebar-hover)] border-2 border-transparent hover:border-[var(--primary-border-color)]"
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 bg-[var(--primary-bg)] h-[calc(100vh-200px)]">
          {Object.entries(docsContent).map(([title, item]) => (
            <SidebarItem
              key={title}
              title={title}
              item={item}
              currentSlug={currentSlug}
              onNavigate={(slug) => {
                handleNavigate(slug);
                setIsSidebarOpen(false);
              }}
              openCategories={openCategories}
              toggleCategory={toggleCategory}
            />
          ))}
        </div>

        <div className="px-4 py-4 border-t-2 border-[var(--primary-border-color)] bg-[var(--primary-bg)] space-y-2">
          <a
            href="/#support"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-[var(--components-main-color)] hover:bg-[var(--sidebar-hover)] transition-all group border-2 border-transparent hover:border-[var(--primary-border-color)] font-medium"
          >
            <HelpCircle size={20} strokeWidth={2.5} />
            <span className="text-sm">Support</span>
          </a>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto bg-[var(--primary-bg)]">
        {/* Mobile Header */}
        <div className="lg:hidden sticky top-0 z-30 bg-[var(--primary-bg)] border-b-2 border-[var(--primary-border-color)] px-4 py-4 shadow-md">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-2.5 rounded-lg hover:bg-[var(--sidebar-hover)] text-[var(--components-main-color)] border-2 border-[var(--primary-border-color)] hover:scale-105 transition-transform"
          >
            <ChevronRight size={20} strokeWidth={2.5} />
          </button>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-12">
          <Breadcrumb path={currentContent.path} onNavigate={handleNavigate} />

          <div className="prose prose-slate max-w-none">
            {parseContent(currentContent.content)}

            {showIntegrationGrid && (
              <IntegrationGrid
                children={currentContent.children}
                onNavigate={handleNavigate}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DocsContent;
