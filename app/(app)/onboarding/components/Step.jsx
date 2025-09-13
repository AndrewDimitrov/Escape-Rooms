import { useState, useEffect } from "react";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";

export default function Step({
  title,
  isCompleted,
  isOpen,
  onToggle,
  children,
  showRefresh = false,
  onRefresh,
  showPulse = false,
  isVerifying = false,
  disabled = false,
}) {
  const [height, setHeight] = useState(isOpen ? "auto" : 0);
  const [contentRef, setContentRef] = useState(null);

  useEffect(() => {
    if (contentRef) {
      const height = isOpen ? contentRef.scrollHeight : 0;
      setHeight(height);
    }
  }, [isOpen, contentRef, children]);

  return (
    <div className="bg-[var(--secondary-bg)] rounded-lg overflow-hidden border-gray-600 border">
      <div
        className={`px-6 py-4 flex items-center justify-between cursor-pointer transition-colors duration-200 ${
          disabled ? "cursor-not-allowed" : "hover:bg-[#2A2A2B]"
        }`}
        onClick={() => !disabled && onToggle()}
      >
        <div className="flex items-center space-x-3">
          <div className="relative">
            {/* Base circle */}
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center border-2 ${
                isCompleted
                  ? "border-green-500 bg-green-500"
                  : "border-gray-600 bg-transparent"
              }`}
            >
              {isCompleted && (
                <svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </div>
            {/* Pulsing animation for the first step when not completed */}
            {showPulse && !isCompleted && (
              <div className="absolute inset-0 animate-ping">
                <div className="absolute inset-0 rounded-full bg-blue-500 opacity-50"></div>
              </div>
            )}
          </div>
          <h3 className="text-lg font-medium text-white">{title}</h3>
        </div>

        <div className="flex items-center space-x-2">
          {showRefresh && !isCompleted && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRefresh();
              }}
              className={`flex items-center space-x-2 text-sm transition-colors duration-200 ${
                isVerifying
                  ? "text-gray-500"
                  : "text-blue-500 hover:text-blue-400"
              }`}
              disabled={isVerifying}
            >
              <ArrowPathIcon
                className={`w-4 h-4 ${isVerifying ? "animate-spin" : ""}`}
              />
              <span>{isVerifying ? "Verifying..." : "Verify"}</span>
            </button>
          )}
          {isOpen ? (
            <ChevronUpIcon className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDownIcon className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </div>

      <div
        style={{ height: `${height}px` }}
        className="transition-[height] duration-300 ease-in-out overflow-hidden"
      >
        <div
          ref={setContentRef}
          className={`px-6 py-4 border-t border-white/10`}
        >
          {!disabled && children}
        </div>
      </div>
    </div>
  );
}
