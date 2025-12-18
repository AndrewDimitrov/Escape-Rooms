"use client";

import { useEffect } from "react";

// Centralize offset calculation
const getScrollOffset = () => {
  if (window.innerWidth < 600) return 65;
  if (window.innerWidth >= 1600) return 75;
  return 60;
};

export function useSmoothScroll() {
  const scrollTo = (targetId) => {
    const element = document.getElementById(targetId);
    if (!element) return;

    // Use scroll-margin-top consistently
    element.style.scrollMarginTop = `${getScrollOffset()}px`;
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;

    const targetId = hash.substring(1);
    const element = document.getElementById(targetId);
    if (!element) return;

    // Set scroll margin
    element.style.scrollMarginTop = `${getScrollOffset()}px`;

    // Use requestAnimationFrame instead of setTimeout for smoother timing
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }, []);

  return scrollTo;
}
