"use client";

import React from "react";
import { ChevronRight } from "lucide-react";

// DON'T import from markdown.js here - it's client-side!
export function Breadcrumb({ path, onNavigate }) {
  const handleCrumbClick = (index) => {
    const targetPath = path.slice(0, index + 1);
    const targetTitle = targetPath[targetPath.length - 1];

    // We'll pass the title back and let the parent handle navigation
    onNavigate(targetTitle);
  };

  return (
    <div className="flex items-center gap-2 text-sm mt-2 mb-6 flex-wrap">
      <span
        className="text-[var(--secondary-text)] hover:text-[var(--components-main-color)] cursor-pointer transition-colors"
        onClick={() => onNavigate("getting-started")}
      >
        Docs
      </span>
      {path.map((item, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight size={16} className="text-[var(--secondary-text)]" />
          <span
            className={`transition-colors ${
              idx === path.length - 1
                ? "text-[var(--contrast-color)] font-medium"
                : "text-[var(--secondary-text)] hover:text-[var(--components-main-color)] cursor-pointer"
            }`}
            onClick={
              idx !== path.length - 1 ? () => handleCrumbClick(idx) : undefined
            }
          >
            {item}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}
