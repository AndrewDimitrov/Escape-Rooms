"use client";

import React from "react";
import { ChevronDown } from "lucide-react";

export const SidebarItem = ({
  title,
  item,
  currentSlug,
  onNavigate,
  level = 0,
  openCategories,
  toggleCategory,
  isLastChild = false,
}) => {
  const hasChildren = item.children && item.children.length > 0;
  const isOpen = openCategories[title];
  const isActive = currentSlug === item.slug;

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();

    // Always navigate
    onNavigate(item.slug);
  };

  const handleChevronClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (hasChildren) {
      toggleCategory(title);
    }
  };

  return (
    <div className="relative mb-0.5">
      {/* Vertical line from parent */}
      {level > 0 && (
        <div
          className="absolute top-0 bottom-0 w-px bg-[var(--contrast-color)] opacity-40"
          style={{
            left: `${level * 12 + 7}px`,
            height: isLastChild ? "50%" : "100%",
          }}
        />
      )}

      {/* Horizontal connector line */}
      {level > 0 && (
        <div
          className="absolute top-1/2 w-3 h-px bg-[var(--contrast-color)] opacity-40"
          style={{
            left: `${level * 12 + 7}px`,
            transform: "translateY(-50%)",
          }}
        />
      )}

      <button
        onClick={handleClick}
        className={`w-full text-left flex items-center px-3 py-2 rounded-md cursor-pointer transition-all relative overflow-hidden ${
          isActive
            ? "bg-[var(--primary-bg)] text-[var(--contrast-color)] font-medium border border-[var(--contrast-color)] shadow-[var(--modal-shadow)]"
            : "hover:bg-[var(--sidebar-hover)] text-[var(--contrast-color)]"
        }`}
        style={{
          marginTop: `${level > 0 ? 0 : 4}px`,
          paddingLeft: `${level > 0 ? level * 12 + 0 : level * 12 + 12}px`,
          marginLeft: `${level > 0 ? level * 12 + 19 : 0}px`,
          maxWidth: `calc(100% - ${level > 0 ? level * 12 + 19 : 0}px)`,
        }}
      >
        {hasChildren && (
          <span
            className="mr-1.5 flex-shrink-0 transition-transform duration-200"
            onClick={handleChevronClick}
            style={{ transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)" }}
          >
            <ChevronDown size={14} strokeWidth={2.5} />
          </span>
        )}
        <span className="font-semibold tracking-tight truncate">{title}</span>
      </button>

      {hasChildren && isOpen && (
        <div className="mt-1 space-y-1">
          {item.children.map((childItem, index) => (
            <SidebarItem
              key={childItem.slug}
              title={childItem.title}
              item={childItem}
              currentSlug={currentSlug}
              onNavigate={onNavigate}
              level={level + 1}
              openCategories={openCategories}
              toggleCategory={toggleCategory}
              isLastChild={index === item.children.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};
