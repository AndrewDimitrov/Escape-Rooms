"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SidebarItem } from "./components/SidebarItem";
import { Breadcrumb } from "./components/Breadcrumb";
import { IntegrationGrid } from "./components/IntegrationGrid";
import { ChevronLeft, ChevronRight, HelpCircle, Home } from "lucide-react";
import { docsContent, parseContent } from "./content";
import { useTheme } from "./components/ThemeProvider";

function DocsContent({ initialSlug }) {
  const { currentTheme, isThemeMounted, toggleToLight, toggleToDark } =
    useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [openCategories, setOpenCategories] = useState({ Integrations: true });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const currentSlug = pathname?.replace("/docs/", "") || initialSlug;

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

            <div className="p-4 border-t-2 border-[var(--primary-border-color)]">
              <div className="relative w-full h-10 bg-[var(--secondary-bg)] border-2 border-[var(--primary-border-color)] rounded-lg overflow-hidden">
                <div
                  className="absolute top-0 h-full w-1/2 bg-[var(--contrast-color)] ease-in-out"
                  style={{
                    transform:
                      currentTheme === "light"
                        ? "translateX(0)"
                        : "translateX(100%)",
                    transition: isThemeMounted
                      ? "transform 300ms ease-in-out"
                      : "none",
                  }}
                />
                <div className="relative flex h-full">
                  <button
                    onClick={toggleToLight}
                    className={`flex-1 flex items-center justify-center gap-2 transition-colors z-10 cursor-pointer ${
                      currentTheme === "light"
                        ? "text-[var(--primary-bg)]"
                        : "text-[var(--components-main-color)]"
                    }`}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                      />
                    </svg>
                    <span className="text-xs font-bold">Light</span>
                  </button>
                  <button
                    onClick={toggleToDark}
                    className={`flex-1 flex items-center justify-center gap-2 transition-colors z-10 cursor-pointer ${
                      currentTheme === "dark"
                        ? "text-[var(--primary-bg)]"
                        : "text-[var(--components-main-color)]"
                    }`}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                      />
                    </svg>
                    <span className="text-xs font-bold">Dark</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute top-8 bg-[var(--primary-bg)] text-[var(--components-main-color)] p-2.5 rounded-lg border-2 border-[var(--primary-border-color)] transition-all duration-200 z-50 shadow-lg cursor-pointer hover:scale-105"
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
            className="p-2 rounded-lg border-2 border-transparent hover:border-[var(--primary-border-color)]"
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 bg-[var(--primary-bg)] h-[calc(100vh-228px)]">
          {Object.entries(docsContent).map(([title, item]) => (
            <SidebarItem
              key={title}
              title={title}
              item={item}
              currentSlug={currentSlug}
              onNavigate={(slug) => {
                handleNavigate(slug);
              }}
              openCategories={openCategories}
              toggleCategory={toggleCategory}
            />
          ))}
        </div>

        <div className="px-2 py-3 border-t border-[var(--primary-border-color)] bg-[var(--primary-bg)]">
          <a
            href="/#support"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[var(--components-main-color)] hover:bg-[var(--sidebar-hover)] transition-all group"
          >
            <HelpCircle size={18} strokeWidth={2} />
            <span className="text-sm font-medium">Support</span>
          </a>
        </div>

        <div className="p-4 border-t-2 border-[var(--primary-border-color)]">
          <div className="relative w-full h-10 bg-[var(--secondary-bg)] border-2 border-[var(--primary-border-color)] rounded-lg overflow-hidden">
            <div
              className="absolute top-0 h-full w-1/2 bg-[var(--contrast-color)] ease-in-out"
              style={{
                transform:
                  currentTheme === "light"
                    ? "translateX(0)"
                    : "translateX(100%)",
                transition: isThemeMounted
                  ? "transform 300ms ease-in-out"
                  : "none",
              }}
            />
            <div className="relative flex h-full">
              <button
                onClick={toggleToLight}
                className={`flex-1 flex items-center justify-center gap-2 transition-colors z-10 cursor-pointer ${
                  currentTheme === "light"
                    ? "text-[var(--primary-bg)]"
                    : "text-[var(--components-main-color)]"
                }`}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
                <span className="text-xs font-bold">Light</span>
              </button>
              <button
                onClick={toggleToDark}
                className={`flex-1 flex items-center justify-center gap-2 transition-colors z-10 cursor-pointer ${
                  currentTheme === "dark"
                    ? "text-[var(--primary-bg)]"
                    : "text-[var(--components-main-color)]"
                }`}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                  />
                </svg>
                <span className="text-xs font-bold">Dark</span>
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute top-8 bg-[var(--primary-bg)] text-[var(--components-main-color)] p-2.5 rounded-lg border-2 border-[var(--primary-border-color)] transition-all duration-200 z-50 shadow-lg cursor-pointer hover:scale-105"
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

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto bg-[var(--primary-bg)]">
        {/* Mobile Header */}
        <div className="lg:hidden sticky top-0 z-30 bg-[var(--primary-bg)] border-b-2 border-[var(--primary-border-color)] px-4 py-4 shadow-md">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-2.5 rounded-lg bg-[var(--sidebar-hover)] text-[var(--components-main-color)] border-2 border-[var(--primary-border-color)] hover:scale-105 transition-transform"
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
