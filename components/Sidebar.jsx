"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "@/lib/toast";
import SidebarSkeleton from "@/app/components/skeletons/SidebarSkeleton";
import CustomSelect from "./CustomSelect";
import { initializeTheme, setTheme } from "@/utils/themeManager";

const menuItems = [
  { name: "Onboarding", icon: "/rocket.svg", href: "/onboarding" },
  { type: "divider" },
  { name: "Home", icon: "/home.svg", href: "/dashboard" },
  { name: "Coupons", icon: "/coupon.svg", href: "/coupons" },
  { name: "Team", icon: "/team.svg", href: "/team" },
];

export default function Sidebar() {
  const [isLoading, setIsLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(true);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [feedbackType, setFeedbackType] = useState("bug");
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [displayName, setDisplayName] = useState(session?.user?.name || "");

  const options = [
    { value: "bug", label: "Bug Report" },
    { value: "feature", label: "Feature Request" },
    { value: "other", label: "Other" },
  ];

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

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackText.trim()) {
      toast("error", "Please enter your feedback.", {
        title: "Feedback Required",
        duration: 7000,
      });
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: feedbackText,
          type: feedbackType,
        }),
      });

      if (response.ok) {
        toast("success", "Thank you for your feedback!", {
          title: "Feedback Submitted",
          duration: 5000,
        });

        setFeedbackText("");
        setFeedbackType("bug");
        setTimeout(() => {
          setShowFeedbackModal(false);
        }, 0);
      } else {
        throw new Error("Failed to send feedback");
      }
    } catch (error) {
      toast("error", "Failed to send feedback. Please try again.", {
        title: "Submission Failed",
        duration: 7000,
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleModalClick = (e) => {
    if (e.target === e.currentTarget) {
      setShowFeedbackModal(false);
    }
  };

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
                src="/logo.webp"
                alt="Logo"
                width={130}
                height={35}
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

              <button
                onClick={() => setShowFeedbackModal(true)}
                className={`w-full flex items-center p-2 rounded-lg hover:bg-[var(--sidebar-hover)] cursor-pointer ${
                  isExpanded ? "pl-4" : "justify-center"
                }`}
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
              </button>
            </div>
          </div>

          {/* User Profile Section */}
          <div className="p-4 max-sm:p-2 border-t border-[var(--primary-border-color)]">
            {session?.user && (
              <div className="flex items-center gap-3 min-h-[36px]">
                {session.user.image && (
                  <div className="w-8 h-8 relative rounded-full overflow-hidden flex-shrink-0">
                    <Image
                      src={session.user.image}
                      alt="Profile"
                      width={32}
                      height={32}
                      className="object-cover"
                    />
                  </div>
                )}
                {isExpanded && (
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {displayName}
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
      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={handleModalClick}
        >
          <div
            className="bg-[var(--modal-bg)] rounded-lg p-6 max-w-md w-full mx-4 border border-[var(--modal-border)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-semibold text-[var(--contrast-color)]">
              Send Feedback
            </h2>
            <form onSubmit={handleFeedbackSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--secondary-text)] mb-5">
                  Feedback Type
                </label>
                <div>
                  <CustomSelect
                    value={feedbackType}
                    onChange={setFeedbackType}
                    options={options}
                  />
                </div>
              </div>
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Tell us what you think..."
                className="w-full h-32 p-3 bg-[var(--modal-secondary-bg)] text-[var(--contrast-color)] border border-[var(--modal-border)] rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 mb-4"
                disabled={isSending}
              />
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowFeedbackModal(false)}
                  className="px-4 py-2 text-[var(--secondary-text)] hover:text-[var(--contrast-color)] hover:bg-[var(--modal-secondary-bg)] rounded-lg transition-colors cursor-pointer"
                  disabled={isSending}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer"
                  disabled={isSending}
                >
                  {isSending ? "Sending..." : "Send Feedback"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Spacer div - always takes collapsed space, expanded space only on desktop */}
      <div
        className={`transition-all duration-300 w-17 max-sm:w-12 ${
          isExpanded ? "xl:w-64" : ""
        }`}
      />
    </>
  );
}
