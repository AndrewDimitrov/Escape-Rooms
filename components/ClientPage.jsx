"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function ClientPage({ isLoggedIn }) {
  const [showPopup, setShowPopup] = useState(false);
  const [hasSeenPopup, setHasSeenPopup] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);

  useEffect(() => {
    // Check if user has seen popup in this session
    const popupShown = sessionStorage.getItem("popupShown");
    if (popupShown) {
      setHasSeenPopup(true);
    }

    // Track time spent on page
    const interval = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
    }, 1000);

    // Mouse leave detection
    const handleMouseLeave = (e) => {
      if (e.clientY <= 0 && !hasSeenPopup) {
        setShowPopup(true);
        setHasSeenPopup(true);
        sessionStorage.setItem("popupShown", "true");
      }
    };

    // Check if user has been on page for 2 minutes without interaction
    const timeoutId = setTimeout(() => {
      if (!hasSeenPopup) {
        setShowPopup(true);
        setHasSeenPopup(true);
        sessionStorage.setItem("popupShown", "true");
      }
    }, 120000); // 2 minutes

    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      clearInterval(interval);
      clearTimeout(timeoutId);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [hasSeenPopup]);

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xs bg-black/30 border-b border-white/20">
        <div className="flex items-center justify-between py-3 px-6 max-w-7xl mx-auto">
          <div className="flex items-center space-x-2">
            <div className="w-32 h-8 relative">
              <div className="text-2xl font-bold">Your Logo</div>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="#features"
              className="relative text-gray-400 px-4 py-2 rounded-md transition-all duration-200 hover:text-white hover:bg-white/10"
            >
              Features
            </Link>
            <Link
              href="/pricing"
              className="relative text-gray-400 px-4 py-2 rounded-md transition-all duration-200 hover:text-white hover:bg-white/10"
            >
              <span>Pricing</span>
            </Link>

            <div className="relative group">
              <button className="relative text-gray-400 px-4 py-2 rounded-md transition-all duration-200 hover:text-white hover:bg-white/10 flex items-center space-x-1">
                <span>Docs</span>
                <svg
                  className="w-4 h-4 ml-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              <div className="absolute top-full left-0 mt-2 w-64 bg-[#1a1a1b]/95 backdrop-blur-sm rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transform group-hover:translate-y-0 -translate-y-2 transition-all duration-200 z-50">
                <Link
                  href="/docs/core"
                  className="flex items-start gap-3 p-3 text-gray-400 transition-colors duration-200 hover:text-white hover:bg-[#2a2a2b] first:rounded-t-lg"
                >
                  <div className="flex-shrink-0">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="font-medium text-gray-200">
                      Core Documentation
                    </div>
                    <div className="text-sm text-gray-400">
                      Tokens, styles, components
                    </div>
                  </div>
                </Link>

                <Link
                  href="/docs/blocks"
                  className="flex items-start gap-3 p-3 text-gray-400 transition-colors duration-200 hover:text-white hover:bg-[#2a2a2b] last:rounded-b-lg"
                >
                  <div className="flex-shrink-0">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 6h16M4 12h16M4 18h16"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="font-medium text-gray-200">Blocks</div>
                    <div className="text-sm text-gray-400">
                      Copy-paste sections
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          <div>
            <Link
              href={isLoggedIn ? "/dashboard" : "/signup"}
              className="w-32 h-12 flex justify-center items-center px-8 py-3 bg-[#1a1a1b]/50 text-white font-medium rounded-md backdrop-blur-md transition-all duration-200 hover:bg-[#2a2a2b]/80 hover:scale-105 hover:shadow-lg active:scale-100"
            >
              {isLoggedIn ? "Dashboard" : "Sign Up"}
            </Link>
          </div>
        </div>
      </header>

      {/* Popup Game Component */}
      {showPopup && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#1A1A1B] p-6 rounded-lg max-w-md w-full">
            <h3 className="text-2xl font-bold text-white mb-4">
              Wait! Solve this puzzle for a special discount
            </h3>
            <p className="text-gray-400 mb-4">
              Mini escape room game will be implemented here
            </p>
            <button
              onClick={() => setShowPopup(false)}
              className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Close for now
            </button>
          </div>
        </div>
      )}
    </>
  );
}
