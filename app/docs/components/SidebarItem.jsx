"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import Link from "next/link";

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
  const hasChildren = item.children && Object.keys(item.children).length > 0;
  const isOpen = openCategories[title];
  const isActive = currentSlug === item.slug;

  const handleClick = () => {
    onNavigate(item.slug);
  };

  const handleChevronClick = (e) => {
    e.stopPropagation();
    if (hasChildren) {
      toggleCategory(title);
    }
  };

  const childrenEntries = hasChildren ? Object.entries(item.children) : [];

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

      <Link
        href={`/docs/${item.slug}`}
        className={`flex items-center px-3 py-2 rounded-md cursor-pointer transition-all relative ${
          isActive
            ? "bg-[var(--primary-bg)] text-[var(--contrast-color)] font-medium border border-[var(--contrast-color)] shadow-[var(--modal-shadow)]"
            : "hover:bg-[var(--sidebar-hover)] text-[var(--contrast-color)]"
        }`}
        style={{
          marginTop: `${level > 0 ? 0 : 4}px`,
          paddingLeft: `${level > 0 ? level * 12 + 0 : level * 12 + 12}px`,
          marginLeft: `${level > 0 ? level * 12 + 19 : 0}px`,
        }}
        onClick={(e) => {
          if (e.button === 0 && !e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            handleClick();
          }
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
        <span className="font-semibold tracking-tight">{title}</span>
      </Link>

      {hasChildren && isOpen && (
        <div className="mt-1 space-y-1">
          {childrenEntries.map(([childTitle, childItem], index) => (
            <SidebarItem
              key={childTitle}
              title={childTitle}
              item={childItem}
              currentSlug={currentSlug}
              onNavigate={onNavigate}
              level={level + 1}
              openCategories={openCategories}
              toggleCategory={toggleCategory}
              isLastChild={index === childrenEntries.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};
