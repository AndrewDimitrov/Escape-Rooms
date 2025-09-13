"use client";

import React, { useEffect, useRef, useState } from "react";
import { toast as hotToast } from "react-hot-toast";
import {
  CheckCircleIcon,
  XCircleIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
} from "@heroicons/react/24/solid";

const MAP = {
  success: {
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    accentColor: "bg-emerald-500",
    Icon: CheckCircleIcon,
    defaultTitle: "Success",
  },
  error: {
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    accentColor: "bg-red-500",
    Icon: XCircleIcon,
    defaultTitle: "Error",
  },
  info: {
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    accentColor: "bg-blue-500",
    Icon: InformationCircleIcon,
    defaultTitle: "Info",
  },
  warning: {
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    accentColor: "bg-amber-500",
    Icon: ExclamationTriangleIcon,
    defaultTitle: "Warning",
  },
};

function Toast({ t, variant, title, message, duration }) {
  const { color, bgColor, borderColor, accentColor, Icon, defaultTitle } =
    MAP[variant];
  const barRef = useRef(null);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (barRef.current && duration) {
      barRef.current.style.animation = "none";
      barRef.current.offsetHeight; // force reflow
      barRef.current.style.animation = `toast-shrink ${duration}ms linear forwards`;
    }

    const timeout = setTimeout(() => {
      setIsExiting(true);
    }, duration - 100);

    return () => clearTimeout(timeout);
  }, [duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      hotToast.dismiss(t.id);
    }, 100); // match the exit animation duration
  };

  return (
    <>
      <style jsx global>{`
        @keyframes toast-shrink {
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }

        @keyframes toast-slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        @keyframes toast-exit {
          from {
            opacity: 1;
            transform: scale(1);
          }
          to {
            opacity: 0;
            transform: scale(0.95);
          }
        }

        .toast-exiting {
          animation: toast-exit 100ms ease-out forwards;
        }
      `}</style>

      <div
        className={`toast-container w-full min-w-[320px] max-w-[420px] ${bgColor} rounded-xl shadow-lg border ${borderColor} backdrop-blur-sm relative overflow-hidden transition-all duration-100 hover:shadow-xl ${
          isExiting ? "toast-exiting" : ""
        }`}
        role="status"
        aria-live="assertive"
      >
        {/* Animated progress bar */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gray-200/30">
          <div
            ref={barRef}
            className={`${accentColor} h-full w-full origin-left`}
          />
        </div>

        <div className="p-4 pt-5">
          <div className="flex items-start gap-3">
            <div className={`${accentColor} rounded-full p-1.5 shadow-sm`}>
              <Icon className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-gray-900 font-semibold text-sm leading-tight mb-1">
                {title ?? defaultTitle}
              </p>
              <p className="text-gray-600 text-sm leading-relaxed">{message}</p>
            </div>
            <button
              onClick={handleClose}
              className="flex-shrink-0 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors duration-150 cursor-pointer"
              aria-label="Close notification"
              type="button"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Subtle gradient overlay for depth */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent pointer-events-none" />
      </div>
    </>
  );
}

export function toast(variant, message, opts = {}) {
  const duration = opts.duration ?? 5000;

  return hotToast.custom(
    (t) => (
      <Toast
        t={t}
        variant={variant}
        title={opts.title}
        message={message}
        duration={duration}
      />
    ),
    {
      duration,
      position: "top-right",
      style: {
        background: "transparent",
        padding: "0",
      },
    }
  );
}

// Demo component to test the toast
export default function ToastDemo() {
  const handleToast = (type) => {
    const messages = {
      success: "New coupon generated successfully!",
      error: "Failed to generate coupon. Please try again.",
      warning: "Coupon limit almost reached.",
      info: "Coupon will expire in 24 hours.",
    };

    const titles = {
      success: "Generated coupon!",
      error: "Generation failed",
      warning: "Limit warning",
      info: "Expiry notice",
    };

    toast(type, messages[type], {
      title: titles[type],
      duration: 15000,
    });
  };

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <div className="max-w-md mx-auto space-y-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Toast Demo</h1>

        <button
          onClick={() => handleToast("success")}
          className="w-full px-4 py-2 shadow-[5px 5px 25px -10px rgba(0,0,0,0.6)] bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
        >
          Success Toast
        </button>

        <button
          onClick={() => handleToast("error")}
          className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
        >
          Error Toast
        </button>

        <button
          onClick={() => handleToast("warning")}
          className="w-full px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
        >
          Warning Toast
        </button>

        <button
          onClick={() => handleToast("info")}
          className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Info Toast
        </button>
      </div>
    </div>
  );
}
