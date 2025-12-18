"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import SidebarSkeleton from "@/app/components/skeletons/SidebarSkeleton";
import { initializeTheme } from "@/utils/themeManager";

const menuItems = [
  { name: "Onboarding", icon: "/rocket.svg", href: "/onboarding" },
  { type: "divider" },
  { name: "Home", icon: "/home.svg", href: "/dashboard" },
  { name: "Team", icon: "/team.svg", href: "/team" },
];

export default function Sidebar() {
  const [isLoading, setIsLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(true);
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [displayName, setDisplayName] = useState(session?.user?.name || "");

  useEffect(() => {
    // Check local storage on initial load
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("sidebarExpanded");
      if (stored !== null) {
        setIsExpanded(stored === "true");
      }
      setIsLoading(false);
      initializeTheme();
    }

    const handleNameUpdate = (e) => {
      setDisplayName(e.detail.name);
    };

    window.addEventListener("user-name-updated", handleNameUpdate);
    return () => {
      window.removeEventListener("user-name-updated", handleNameUpdate);
    };
  }, []);

  // Add effect to save state changes
  useEffect(() => {
    if (!isLoading && typeof window !== "undefined") {
      localStorage.setItem("sidebarExpanded", isExpanded);
    }
  }, [isExpanded, isLoading]);

  useEffect(() => {
    // Update from session initially
    setDisplayName(session?.user?.name || "");
  }, [session?.user?.name]);

  // Close sidebar when clicking outside on mobile
  const handleOverlayClick = () => {
    if (window.innerWidth <= 1024) {
      setIsExpanded(false);
    }
  };

  // Show skeleton while loading or session is loading
  if (isLoading || status === "loading") {
    return <SidebarSkeleton />;
  }

  const sidebarWidth = isExpanded ? "w-64 max-sm:w-56" : "w-17 max-sm:w-12";

  return (
    <>
      {/* Mobile Overlay - only show on screens < 1024px when sidebar is expanded */}
      {isExpanded && (
        <div
          className="fixed inset-0 bg-black/50 z-30 xl:hidden"
          onClick={handleOverlayClick}
        />
      )}
      <aside
        className={`h-screen bg-[var(--primary-bg)] transition-all duration-300 ${sidebarWidth} transition-normal fixed left-0 top-0 z-40 border-r border-[var(--primary-border-color)] zoomSidebar`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-3 max-sm:py-3.5 max-sm:px-1.5 border-b border-[var(--primary-border-color)]">
            {isExpanded && (
              <Image
                src="/GoEscapify.svg"
                alt="GoEscapify Logo"
                width={140}
                height={40}
                className="object-contain ml-2"
                style={{
                  filter: `
                    brightness(var(--icons-brightness))
                    invert(var(--icons-invert))
                  `,
                }}
              />
            )}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 max-sm:p-1.5 rounded-lg hover:bg-[var(--sidebar-hover)] cursor-pointer"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isExpanded ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 5l7 7-7 7M5 5l7 7-7 7"
                  />
                )}
              </svg>
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-4 max-sm:p-2">
            <ul className="space-y-2 max-sm:space-y-1">
              {menuItems.map((item, index) =>
                item.type === "divider" ? (
                  <li key={`divider-${index}`} className="my-4 max-sm:my-2">
                    <hr className="border-[var(--primary-border-color)]" />
                  </li>
                ) : (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className={`flex items-center p-2 rounded-lg hover:bg-[var(--sidebar-hover)] ${
                        pathname === item.href
                          ? "bg-[var(--sidebar-hover)]"
                          : ""
                      } ${isExpanded ? "pl-4" : "justify-center"}`}
                    >
                      <div className="w-6 h-6 max-sm:w-5 max-sm:h-5 relative flex-shrink-0">
                        <Image
                          src={item.icon}
                          alt={item.name}
                          width={24}
                          height={24}
                          className="object-contain max-sm:w-5 max-sm:h-5"
                          style={{
                            filter: `
                              ${
                                item.name === "Onboarding"
                                  ? "brightness(0)"
                                  : "brightness(var(--icons-brightness))"
                              }
                              invert(var(--icons-invert))
                            `,
                          }}
                        />
                      </div>
                      {isExpanded && (
                        <span className="ml-3 max-sm:ml-2 whitespace-nowrap max-sm:text-sm">
                          {item.name}
                        </span>
                      )}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </nav>

          {/* Bottom Actions */}
          <div className="mt-auto p-4 max-sm:p-2 border-t border-[var(--primary-border-color)]">
            <div className="space-y-2">
              <Link
                href="/settings"
                className={`flex items-center p-2 rounded-lg hover:bg-[var(--sidebar-hover)] ${
                  pathname === "/settings"
                    ? "hover:bg-[var(--sidebar-hover)]"
                    : ""
                } ${isExpanded ? "pl-4" : "justify-center"}`}
              >
                <div className="w-6 h-6 relative flex-shrink-0">
                  <Image
                    src="/settings.svg"
                    alt="Settings"
                    width={24}
                    height={24}
                    className="object-contain max-sm:w-5 max-sm:h-5"
                    style={{
                      filter: `
                        brightness(0)
                        invert(var(--icons-invert))
                      `,
                    }}
                  />
                </div>
                {isExpanded && (
                  <span className="ml-2 whitespace-nowrap">Settings</span>
                )}
              </Link>

              <Link
                href="/#support"
                target="_blank"
                className={`flex items-center p-2 rounded-lg hover:bg-[var(--sidebar-hover)] ${
                  pathname === "/" ? "hover:bg-[var(--sidebar-hover)]" : ""
                } ${isExpanded ? "pl-4" : "justify-center"}`}
              >
                <div className="w-6 h-6 relative flex-shrink-0">
                  <Image
                    src="/feedback.svg"
                    alt="Feedback"
                    width={24}
                    height={24}
                    className="object-contain max-sm:w-5 max-sm:h-5"
                    style={{
                      filter: `
                        brightness(0)
                        invert(var(--icons-invert))
                      `,
                    }}
                  />
                </div>
                {isExpanded && (
                  <span className="ml-2 whitespace-nowrap">Feedback</span>
                )}
              </Link>
            </div>
          </div>

          {/* User Profile Section */}
          <div className="p-4 max-sm:p-2 border-t border-[var(--primary-border-color)]">
            {session?.user && (
              <div className="flex items-center gap-3 min-h-[36px]">
                <div className="w-8 h-8 relative rounded-full overflow-hidden flex-shrink-0 bg-[var(--secondary-bg)] flex items-center justify-center border border-gray-500">
                  {session.user.image ? (
                    <Image
                      src={session.user.image}
                      alt="Profile"
                      width={32}
                      height={32}
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-black text-white text-sm font-medium">
                      {session.user.name?.[0]?.toUpperCase() ||
                        session.user.email?.[0]?.toUpperCase() ||
                        "U"}
                    </div>
                  )}
                </div>
                {isExpanded && (
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {session.user.name ||
                        session.user.email?.split("@")[0] ||
                        "User"}
                    </p>
                    <p className="text-xs text-[var(--secondary-text)] truncate">
                      {session.user.email}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </aside>
      {/* Spacer div - always takes collapsed space, expanded space only on desktop */}
      <div
        className={`transition-all duration-300 w-17 max-sm:w-12 ${
          isExpanded ? "xl:w-64" : ""
        }`}
      />
    </>
  );
}
