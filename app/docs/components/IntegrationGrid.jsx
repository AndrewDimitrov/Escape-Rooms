"use client";

import React from "react";
import { ArrowRight } from "lucide-react";

export function IntegrationGrid({ children, onNavigate }) {
  return (
    <div className="mt-8 mb-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Object.entries(children).map(([title, item]) => (
          <div
            key={title}
            onClick={() => onNavigate(item.slug)}
            className="border border-[var(--primary-border-color)] rounded-xl p-6 hover:border-[var(--profile-button-border-hover)] hover:shadow-sm transition-all cursor-pointer bg-[var(--primary-bg)] group"
          >
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-lg font-semibold text-[var(--contrast-color)] group-hover:text-[var(--profile-button-text)] transition-colors">
                {title}
              </h3>
              <ArrowRight
                size={18}
                className="text-[var(--secondary-text)] group-hover:text-[var(--profile-button-text)] group-hover:translate-x-1 transition-all"
              />
            </div>
            <p className="text-sm text-[var(--secondary-text)] leading-relaxed">
              Learn how to integrate with {title}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
