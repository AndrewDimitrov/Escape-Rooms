"use client";

import React from "react";

export function ThemeToggle({ currentTheme, toggleTheme }) {
  // Don't render until theme is determined
  if (!currentTheme) return null;

  return (
    <div className="p-4 border-t-2 border-[var(--primary-border-color)]">
      <div className="relative w-full h-10 bg-[var(--secondary-bg)] border-2 border-[var(--primary-border-color)] rounded-lg overflow-hidden">
        <div
          className="absolute top-0 h-full w-1/2 bg-[var(--contrast-color)]"
          style={{
            transform:
              currentTheme === "light" ? "translateX(0)" : "translateX(100%)",
            transition: "transform 300ms ease-in-out",
          }}
        />
        <div className="relative flex h-full">
          <button
            onClick={() => currentTheme !== "light" && toggleTheme()}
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
            onClick={() => currentTheme !== "dark" && toggleTheme()}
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
  );
}
