"use client";

import { useEffect, useState } from "react";
import { initializeTheme } from "@/utils/themeManager";

export default function SidebarSkeleton() {
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    // Check local storage on mount
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("sidebarExpanded");
      if (stored !== null) {
        setIsExpanded(stored === "true");
      }
    }

    initializeTheme();
  }, []);

  const sidebarWidth = isExpanded ? "w-64 max-sm:w-56" : "w-17 max-sm:w-12";

  return (
    <>
      <aside
        className={`h-screen bg-[var(--primary-bg)] transition-all duration-300 ${sidebarWidth} fixed left-0 top-0 z-40 border-r border-[var(--primary-border-color)] zoomSidebar`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-3 max-sm:p-2 border-b border-[var(--primary-border-color)]">
            {isExpanded && (
              <div className="w-6 h-6 max-sm:w-5 max-sm:h-5 m-2 max-sm:m-1 bg-[var(--sidebar-skeleton-bg)] rounded animate-pulse" />
            )}
            <div className="w-6 h-6 max-sm:w-5 max-sm:h-5 m-2 max-sm:m-1 bg-[var(--sidebar-skeleton-bg)] rounded animate-pulse" />
          </div>

          {/* Nav items */}
          <nav className="flex-1 overflow-hidden p-4 max-sm:p-2">
            <div className="space-y-2 max-sm:space-y-1">
              {[1, 2, 3].map((index) => (
                <div key={index}>
                  <div
                    className={`flex items-center p-2 rounded-lg ${
                      isExpanded ? "pl-0" : "justify-center"
                    }`}
                  >
                    <div className="w-6 h-6 max-sm:w-5 max-sm:h-5 bg-[var(--sidebar-skeleton-bg)] rounded animate-pulse flex-shrink-0" />
                    {isExpanded && (
                      <div className="ml-3 max-sm:ml-2 h-5 max-sm:h-4 w-24 bg-[var(--sidebar-skeleton-bg)] rounded animate-pulse" />
                    )}
                  </div>
                  {index === 1 && (
                    <hr className="animate-pulse border-b border-t-0 border-[var(--primary-border-color)] my-4 max-sm:my-3" />
                  )}
                </div>
              ))}
            </div>
          </nav>

          {/* Bottom Actions */}
          <div className="mt-auto p-4 max-sm:p-3 border-t border-[var(--primary-border-color)]">
            <div className="space-y-2 max-sm:space-y-1">
              {[1, 2].map((index) => (
                <div
                  key={index}
                  className={`flex items-center p-2 rounded-lg ${
                    isExpanded ? "pl-0" : "justify-center"
                  }`}
                >
                  <div className="w-6 h-6 max-sm:w-5 max-sm:h-5 bg-[var(--sidebar-skeleton-bg)] rounded animate-pulse flex-shrink-0" />
                  {isExpanded && (
                    <div className="ml-3 max-sm:ml-2 h-5 max-sm:h-4 w-24 bg-[var(--sidebar-skeleton-bg)] rounded animate-pulse" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* User Profile Section */}
          <div className="p-4 max-sm:p-3 border-t border-[var(--primary-border-color)]">
            <div className="flex items-center gap-3 max-sm:gap-2">
              <div className="w-8 h-8 max-sm:w-7 max-sm:h-7 bg-[var(--sidebar-skeleton-bg)] rounded-full animate-pulse flex-shrink-0" />
              {isExpanded && (
                <div className="min-w-0 flex-1">
                  <div className="h-4 max-sm:h-3.5 w-32 bg-[var(--sidebar-skeleton-bg)] rounded animate-pulse mb-2" />
                  <div className="h-3 max-sm:h-2.5 w-24 bg-[var(--sidebar-skeleton-bg)] rounded animate-pulse" />
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Spacer div that pushes content */}
      <div className={`transition-all duration-300 ${sidebarWidth}`} />
    </>
  );
}
