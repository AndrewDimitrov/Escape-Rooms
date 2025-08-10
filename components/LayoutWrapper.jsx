"use client";

import { useEffect, useState } from "react"; // ✅
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import Sidebar from "@/components/Sidebar";
import SidebarSkeleton from "@/app/components/skeletons/SidebarSkeleton";
import { initializeTheme } from "@/utils/themeManager";

export default function LayoutWrapper({ children }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  useEffect(() => {
    initializeTheme();
  }, []);

  // Include paths that should have the sidebar
  const authenticatedPaths = [
    "/dashboard",
    "/settings",
    "/coupons",
    "/team",
    "/onboarding",
  ];

  // Check if current path should have sidebar
  const isAuthenticatedPath = authenticatedPaths.some((path) =>
    pathname.startsWith(path)
  );

  // Don't show sidebar for non-authenticated paths
  if (!isAuthenticatedPath) {
    return children;
  }

  // Show skeleton while loading session
  if (status === "loading") {
    return (
      <div className="flex min-h-screen bg-[var(--primary-bg)]">
        <SidebarSkeleton />
        <div className="flex-1">{children}</div>
      </div>
    );
  }

  // Don't show sidebar if not authenticated
  if (!session?.user) {
    return children;
  }

  return (
    <div className="flex min-h-screen bg-[var(--primary-bg)]">
      <Sidebar />
      <div className="flex-1">{children}</div>
    </div>
  );
}
