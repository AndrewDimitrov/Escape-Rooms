"use client";

import { ChevronLeft, ChevronRight, HelpCircle, Home } from "lucide-react";
import Link from "next/link";
import { SidebarItem } from "./SidebarItem";
import { useTheme } from "./ThemeProvider";

export default function DocsSidebar({
  isOpen,
  onToggle,
  currentSlug,
  navigationTree,
  openCategories,
  toggleCategory,
  onNavigate,
}) {
  const { currentTheme, isThemeMounted, toggleToLight, toggleToDark } =
    useTheme();

  return (
    <>
      {/* Desktop Sidebar */}
      <div
        className={`${
          isOpen ? "w-72 border-r-2" : "w-0 border-r-0"
        } bg-[var(--primary-bg)] border-[var(--primary-border-color)] overflow-visible transition-all duration-300 flex-col relative hidden lg:flex shadow-lg`}
      >
        {isOpen && (
          <>
            {/* Header */}
            <div className="px-6 py-6 border-b-2 border-[var(--primary-border-color)] bg-[var(--primary-bg)]">
              <div className="flex justify-start relative">
                <Link
                  href="/"
                  className="hover:opacity-80 transition-opacity"
                  title="Return to home"
                >
                  <img
                    src="/GoEscapify.png"
                    alt="GoEscapify"
                    className="h-9 filter-[var(--logo-filter)]"
                  />
                </Link>
                <p className="text-xs text-[var(--secondary-text)] font-medium absolute -bottom-[11px] left-[25.5%] -translate-x-1/2">
                  v1.0
                </p>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto px-4 py-4 bg-[var(--primary-bg)]">
              {navigationTree.map((item) => (
                <SidebarItem
                  key={item.slug}
                  title={item.title}
                  item={item}
                  currentSlug={currentSlug}
                  onNavigate={onNavigate}
                  openCategories={openCategories}
                  toggleCategory={toggleCategory}
                />
              ))}
            </div>

            {/* Support */}
            <div className="px-2 py-3 border-t border-[var(--primary-border-color)] bg-[var(--primary-bg)]">
              <a
                href="/#support"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[var(--components-main-color)] hover:bg-[var(--sidebar-hover)] transition-all group"
              >
                <HelpCircle size={18} strokeWidth={2} />
                <span className="text-sm font-medium">Support</span>
              </a>
            </div>

            {/* Theme Toggle */}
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

        {/* Toggle Button */}
        <button
          onClick={onToggle}
          className="absolute top-8 bg-[var(--primary-bg)] text-[var(--components-main-color)] p-2.5 rounded-lg border-2 border-[var(--primary-border-color)] transition-all duration-200 z-50 shadow-lg cursor-pointer hover:scale-105"
          style={{
            right: isOpen ? "-20px" : "auto",
            left: isOpen ? "auto" : "20px",
          }}
          aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
        >
          {isOpen ? (
            <ChevronLeft size={20} strokeWidth={2.5} />
          ) : (
            <ChevronRight size={20} strokeWidth={2.5} />
          )}
        </button>
      </div>

      {/* Mobile Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-72 bg-[var(--primary-bg)] border-r-2 border-[var(--primary-border-color)] z-50 transform transition-transform duration-300 lg:hidden shadow-2xl flex flex-col`}
        style={{
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
        }}
      >
        {/* Mobile Header */}
        <div className="px-6 py-4 border-b-2 border-[var(--primary-border-color)] bg-[var(--primary-bg)] flex justify-between items-center flex-shrink-0">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hover:opacity-80 transition-opacity"
              title="Return to home"
            >
              <img src="/GoEscapify.png" alt="GoEscapify" className="h-6.5" />
            </Link>
          </div>
          <button
            onClick={onToggle}
            className="bg-[var(--primary-bg)] text-[var(--components-main-color)] p-2.5 rounded-lg border-2 border-[var(--primary-border-color)] transition-all duration-200 z-50 shadow-lg cursor-pointer hover:scale-105"
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </button>
        </div>

        {/* Mobile Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-4 bg-[var(--primary-bg)]">
          {navigationTree.map((item) => (
            <SidebarItem
              key={item.slug}
              title={item.title}
              item={item}
              currentSlug={currentSlug}
              onNavigate={onNavigate}
              openCategories={openCategories}
              toggleCategory={toggleCategory}
            />
          ))}
        </div>

        {/* Mobile Support */}
        <div className="px-2 py-3 border-t border-[var(--primary-border-color)] bg-[var(--primary-bg)] flex-shrink-0">
          <a
            href="/#support"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[var(--components-main-color)] hover:bg-[var(--sidebar-hover)] transition-all group"
          >
            <HelpCircle size={18} strokeWidth={2} />
            <span className="text-sm font-medium">Support</span>
          </a>
        </div>

        {/* Mobile Theme Toggle */}
        <div className="p-4 border-t-2 border-[var(--primary-border-color)] flex-shrink-0">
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
      </div>
    </>
  );
}
