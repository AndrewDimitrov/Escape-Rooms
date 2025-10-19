"use client";

import React from "react";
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
    <div className="flex items-center gap-2 text-sm mb-8 flex-wrap">
      <span
        className="font-semibold text-[var(--contrast-color)] cursor-pointer hover:opacity-70 transition-opacity tracking-wide"
        onClick={() => onNavigate("getting-started")}
      >
        Documentation
      </span>
      {path.map((item, idx) => (
        <React.Fragment key={idx}>
          <span className="text-[var(--secondary-text)] font-light text-xl">
            ›
          </span>
          <span
            className={`font-semibold tracking-wide transition-opacity ${
              idx === path.length - 1
                ? "text-[var(--components-main-color)]"
                : "text-[var(--contrast-color)] cursor-pointer hover:opacity-70"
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
