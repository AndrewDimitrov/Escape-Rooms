"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { initializeTheme } from "@/utils/themeManager";

export default function LayoutWrapper({ children }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  useEffect(() => {
    initializeTheme();
  }, []);

  const authenticatedPaths = [
    "/page",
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

  // Don't show sidebar if not authenticated
  if (!session?.user) {
    return children;
  }

  return children;
}
