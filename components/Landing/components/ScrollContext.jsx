"use client";

import { useEffect } from "react";

export function useSmoothScroll() {
  const scrollTo = (targetId) => {
    const element = document.getElementById(targetId);
    if (element) {
      const yOffset = window.innerWidth >= 1600 ? -75 : -60;

      const y =
        element.getBoundingClientRect().top + window.pageYOffset + yOffset;

      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  useEffect(() => {
    // Check if URL contains a hash
    const hash = window.location.hash;
    if (hash) {
      // Remove the '#' character to get the ID
      const targetId = hash.substring(1);
      const element = document.getElementById(targetId);

      if (element) {
        // Set scroll-margin-top dynamically
        const offset = window.innerWidth >= 1600 ? 75 : 60;
        element.style.scrollMarginTop = `${offset}px`;

        // Scroll to top first, then to target
        window.scrollTo({ top: 0, behavior: "instant" });

        // Small delay to ensure DOM is ready and scroll has reset
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
    }
  }, []);

  return scrollTo;
}
