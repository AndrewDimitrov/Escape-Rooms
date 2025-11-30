import React from "react";
import { ArrowRight, Globe, Server } from "lucide-react";

export function HostingProviderGrid({ children, onNavigate }) {
  // Map of hosting providers to icons
  const getProviderIcon = (slug) => {
    const iconMap = {
      wordpress: "🔷",
      wix: "⚡",
      Squarespace: "⬛",
      shopify: "🛍️",
      webflow: "🌊",
      html: "📄",
      react: "⚛️",
      nextjs: "▲",
      vercel: "▲",
      netlify: "💎",
    };

    const provider = slug.split("/").pop();
    return iconMap[provider] || "🌐";
  };

  return (
    <div className="mt-8 mb-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {children.map((child) => (
          <div
            key={child.slug}
            onClick={() => onNavigate(child.slug)}
            className="border border-[var(--primary-border-color)] rounded-xl p-6 hover:border-[var(--profile-button-text)] hover:shadow-sm transition-all cursor-pointer bg-[var(--primary-bg)] group"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{getProviderIcon(child.slug)}</span>
                <h3 className="text-lg font-semibold text-[var(--contrast-color)] group-hover:text-[var(--profile-button-text)] transition-colors">
                  {child.title}
                </h3>
              </div>
              <ArrowRight
                size={18}
                className="text-[var(--secondary-text)] group-hover:text-[var(--profile-button-text)] group-hover:translate-x-1 transition-all flex-shrink-0"
              />
            </div>
            <p className="text-sm text-[var(--secondary-text)] leading-relaxed">
              See how to add the script to <br /> {child.title}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
