"use client";

import { useEffect, useState } from "react";

export default function SidebarSkeleton() {
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    // Check session storage on mount
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem("sidebarExpanded");
      if (stored !== null) {
        setIsExpanded(stored === "true");
      }
    }
  }, []);

  const sidebarWidth = isExpanded ? "w-64" : "w-17";

  return (
    <>
      <aside
        className={`h-screen bg-[#1A1B1B] transition-all duration-300 ${sidebarWidth} fixed left-0 top-0 z-40 border-r border-white/10`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-3 border-b border-white/10">
            {isExpanded && (
              <div className="w-6 h-6 bg-[#2A2A2B] rounded animate-pulse" />
            )}
            <div className="w-6 h-6 bg-[#2A2A2B] rounded animate-pulse" />
          </div>

          {/* Nav items */}
          <nav className="flex-1 overflow-y-auto p-4">
            <div className="space-y-2">
              {[1, 2, 3, 4].map((index) => (
                <div
                  key={index}
                  className={`flex items-center p-2 rounded-lg ${
                    isExpanded ? "pl-4" : "justify-center"
                  }`}
                >
                  <div className="w-6 h-6 bg-[#2A2A2B] rounded animate-pulse" />
                  {isExpanded && (
                    <div className="ml-3 h-4 w-24 bg-[#2A2A2B] rounded animate-pulse" />
                  )}
                </div>
              ))}
            </div>
          </nav>

          {/* Bottom section */}
          <div className="mt-auto p-4 border-t border-white/10">
            <div className="space-y-2">
              {[1, 2].map((index) => (
                <div
                  key={index}
                  className={`flex items-center p-2 rounded-lg ${
                    isExpanded ? "pl-4" : "justify-center"
                  }`}
                >
                  <div className="w-6 h-6 bg-[#2A2A2B] rounded animate-pulse" />
                  {isExpanded && (
                    <div className="ml-3 h-4 w-24 bg-[#2A2A2B] rounded animate-pulse" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* User profile section */}
          <div className="p-4 border-t border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#2A2A2B] rounded-full animate-pulse" />
              {isExpanded && (
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 bg-[#2A2A2B] rounded animate-pulse" />
                  <div className="h-3 w-24 bg-[#2A2A2B] rounded animate-pulse" />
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
