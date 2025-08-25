"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "@/lib/toast";
import SidebarSkeleton from "@/app/components/skeletons/SidebarSkeleton";
import CustomSelect from "./CustomSelect";
import { initializeTheme } from "@/utils/themeManager";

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
  }, []);

  // Add effect to save state changes
  useEffect(() => {
    if (!isLoading && typeof window !== "undefined") {
      localStorage.setItem("sidebarExpanded", isExpanded);
    }
  }, [isExpanded, isLoading]);

  // Close sidebar when clicking outside on mobile
  const handleOverlayClick = () => {
    if (window.innerWidth < 1024) {
      setIsExpanded(false);
    }
  };

  // Show skeleton while loading or session is loading
  if (isLoading || status === "loading") {
    return <SidebarSkeleton />;
  }

  const sidebarWidth = isExpanded ? "w-64" : "w-17";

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
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={handleOverlayClick}
        />
      )}

      <aside
        className={`h-screen bg-[var(--primary-bg)] transition-all duration-300 ${sidebarWidth} fixed left-0 top-0 z-40 border-r border-[var(--primary-border-color)]`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-3 border-b border-[var(--primary-border-color)]">
            {isExpanded && (
              <Image
                src="/logo.svg"
                alt="Logo"
                width={24}
                height={24}
                className="object-contain"
              />
            )}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer"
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

          <nav className="flex-1 overflow-hidden p-4">
            <ul className="space-y-2">
              {menuItems.map((item, index) =>
                item.type === "divider" ? (
                  <li key={`divider-${index}`} className="my-4">
                    <hr className="border-gray-200 dark:border-gray-500" />
                  </li>
                ) : (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className={`flex items-center p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 ${
                        pathname === item.href
                          ? "bg-gray-100 dark:bg-gray-600"
                          : ""
                      } ${isExpanded ? "pl-4" : "justify-center"}`}
                    >
                      <div className="w-6 h-6 relative flex-shrink-0">
                        <Image
                          src={item.icon}
                          alt={item.name}
                          width={24}
                          height={24}
                          className={`object-contain filter brightness-0 invert ${
                            item.name === "Home" || item.name === "Coupons"
                              ? "drop-shadow-[0_0_0_white]"
                              : ""
                          }`}
                        />
                      </div>
                      {isExpanded && (
                        <span className="ml-3 whitespace-nowrap">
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
          <div className="mt-auto p-4 border-t border-gray-200 dark:border-gray-500">
            <div className="space-y-2">
              <Link
                href="/settings"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 ${
                  pathname === "/settings" ? "bg-gray-100 dark:bg-gray-600" : ""
                } ${isExpanded ? "pl-4" : "justify-center"}`}
              >
                <div className="w-6 h-6 relative flex-shrink-0">
                  <Image
                    src="/settings.svg"
                    alt="Settings"
                    width={24}
                    height={24}
                    className="object-contain filter brightness-0 invert"
                  />
                </div>
                {isExpanded && (
                  <span className="ml-3 whitespace-nowrap">Settings</span>
                )}
              </Link>

              <button
                onClick={() => setShowFeedbackModal(true)}
                className={`w-full flex items-center p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer ${
                  isExpanded ? "pl-4" : "justify-center"
                }`}
              >
                <div className="w-6 h-6 relative flex-shrink-0">
                  <Image
                    src="/feedback.svg"
                    alt="Feedback"
                    width={24}
                    height={24}
                    className="object-contain filter brightness-0 invert"
                  />
                </div>
                {isExpanded && (
                  <span className="ml-3 whitespace-nowrap">Feedback</span>
                )}
              </button>
            </div>
          </div>

          {/* User Profile Section */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-500">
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
                      {session.user.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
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
            className="bg-[#1A1B1B] rounded-lg p-6 max-w-md w-full mx-4 border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-semibold mb-4 text-white">
              Send Feedback
            </h2>
            <form onSubmit={handleFeedbackSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-400 mb-2">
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
                className="w-full h-32 p-3 bg-[#2A2A2B] text-white border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
                disabled={isSending}
              />
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowFeedbackModal(false)}
                  className="px-4 py-2 text-gray-400 hover:text-white hover:bg-[#2A2A2B] rounded-lg transition-colors cursor-pointer"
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
        className={`transition-all duration-300 w-17 ${
          isExpanded ? "lg:w-64" : ""
        }`}
      />
    </>
  );
}
