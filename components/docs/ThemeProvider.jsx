"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // Initialize theme state with null to indicate "not yet determined"
  const [currentTheme, setCurrentTheme] = useState(null);
  const [isThemeMounted, setIsThemeMounted] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      // Get stored theme or system preference
      const storedTheme = localStorage.getItem("theme");
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light";
      const initialTheme = storedTheme || systemTheme;

      // Set theme without animation initially
      document.documentElement.setAttribute("data-theme", initialTheme);
      setCurrentTheme(initialTheme);

      // Enable animations after initial load
      setTimeout(() => {
        setIsThemeMounted(true);
      }, 300);
    }
  }, []);

  // Don't render anything until theme is determined
  if (currentTheme === null) {
    return null;
  }

  const toggleToLight = () => {
    setCurrentTheme("light");
    document.documentElement.setAttribute("data-theme", "light");
    localStorage.setItem("theme", "light");
  };

  const toggleToDark = () => {
    setCurrentTheme("dark");
    document.documentElement.setAttribute("data-theme", "dark");
    localStorage.setItem("theme", "dark");
  };

  return (
    <ThemeContext.Provider
      value={{ currentTheme, isThemeMounted, toggleToLight, toggleToDark }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
