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

    // Calculate position BEFORE any style changes
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition =
      elementPosition + window.pageYOffset - getScrollOffset();

    // Now do the scroll without modifying element styles
    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;

    const targetId = hash.substring(1);
    const element = document.getElementById(targetId);
    if (!element) return;

    // Batch layout reads together
    requestAnimationFrame(() => {
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition =
        elementPosition + window.pageYOffset - getScrollOffset();

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    });
  }, []);

  return scrollTo;
}
