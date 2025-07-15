"use client";

import { useState, useEffect } from "react";

export default function PopupGame() {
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

  if (!showPopup) return null;

  return (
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
  );
}
