"use client";

export function useSmoothScroll() {
  const scrollTo = (targetId) => {
    const element = document.getElementById(targetId);
    if (element) {
      const yOffset = -60; // Adjust for header height
      const y =
        element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return scrollTo;
}
