"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import { docsContent } from "../content";

export function Breadcrumb({ path, onNavigate }) {
  const handleCrumbClick = (index) => {
    const targetPath = path.slice(0, index + 1);
    for (const [key, value] of Object.entries(docsContent)) {
      if (JSON.stringify(value.path) === JSON.stringify(targetPath)) {
        onNavigate(value.slug);
        return;
      }
      if (value.children) {
        for (const [childKey, childValue] of Object.entries(value.children)) {
          if (JSON.stringify(childValue.path) === JSON.stringify(targetPath)) {
            onNavigate(childValue.slug);
            return;
          }
        }
      }
    }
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
          <ChevronRight size={14} className="text-[var(--secondary-text)]" />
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
