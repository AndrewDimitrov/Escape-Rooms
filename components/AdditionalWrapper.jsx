"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { initializeTheme } from "@/utils/themeManager";

export default function LayoutWrapper({ children }) {
  const pathname = usePathname();

  useEffect(() => {
    initializeTheme();
  }, []);

  const authenticatedPaths = [
    "/",
    "/signup",
    "/tos",
    "/privacy-policy",
    "/invite",
  ];

  const isAuthenticatedPath = authenticatedPaths.some((path) =>
    pathname.startsWith(path)
  );

  if (!isAuthenticatedPath) {
    return children;
  }

  return children;
}
