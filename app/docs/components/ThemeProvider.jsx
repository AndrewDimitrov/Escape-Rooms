"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [currentTheme, setCurrentTheme] = useState("light");
  const [isThemeMounted, setIsThemeMounted] = useState(false);

  useEffect(() => {
    // Only runs once when provider mounts
    if (typeof window !== "undefined") {
      const savedTheme = window.sessionStorage.getItem("theme") || "light";
      setCurrentTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
      setIsThemeMounted(true);
    }
  }, []);

  const toggleToLight = () => {
    setCurrentTheme("light");
    document.documentElement.setAttribute("data-theme", "light");
    window.sessionStorage.setItem("theme", "light");
  };

  const toggleToDark = () => {
    setCurrentTheme("dark");
    document.documentElement.setAttribute("data-theme", "dark");
    window.sessionStorage.setItem("theme", "dark");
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
