"use client";

import React from "react";

export function IntegrationGrid({ children, onNavigate }) {
  return (
    <div className="mt-12">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Object.entries(children).map(([title, item]) => (
          <div
            key={title}
            onClick={() => onNavigate(item.slug)}
            className="border-2 border-[var(--primary-border-color)] rounded-lg p-6 hover:border-[var(--contrast-color)] hover:shadow-lg transition-all cursor-pointer bg-[var(--primary-bg)] group hover:-translate-y-1"
          >
            <h3 className="text-lg font-bold mb-2 text-[var(--components-main-color)] group-hover:underline tracking-tight">
              {title}
            </h3>
            <p className="text-sm text-[var(--secondary-text)] leading-relaxed">
              Click to view {title} integration details
            </p>
          </div>
        ))}
      </div>
    </div>  
  );
}
