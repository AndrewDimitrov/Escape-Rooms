"use client";

import { createContext, useContext, useState, useEffect } from "react";

const SidebarContext = createContext();

export function SidebarProvider({ children, navigationTree }) {
  const [openCategories, setOpenCategories] = useState({});
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize: open all categories that have children (only once)
  useEffect(() => {
    if (!isInitialized && navigationTree) {
      const initialOpenCategories = {};
      
      navigationTree.forEach((item) => {
        if (item.isCategory && item.children && item.children.length > 0) {
          initialOpenCategories[item.title] = true;
        }
      });

      setOpenCategories(initialOpenCategories);
      setIsInitialized(true);
    }
  }, [navigationTree, isInitialized]);

  const toggleCategory = (category) => {
    setOpenCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  return (
    <SidebarContext.Provider value={{ openCategories, toggleCategory }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within SidebarProvider");
  }
  return context;
}