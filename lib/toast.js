"use client";

import React, { useEffect, useRef } from "react";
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
    color: "text-green-500",
    border: "border-l-8 border-green-500",
    Icon: CheckCircleIcon,
    defaultTitle: "Success",
  },
  error: {
    color: "text-rose-500",
    border: "border-l-8 border-rose-500",
    Icon: XCircleIcon,
    defaultTitle: "Error",
  },
  info: {
    color: "text-blue-500",
    border: "border-l-8 border-blue-500",
    Icon: InformationCircleIcon,
    defaultTitle: "Info",
  },
  warning: {
    color: "text-amber-500",
    border: "border-l-8 border-amber-500",
    Icon: ExclamationTriangleIcon,
    defaultTitle: "Warning",
  },
};

function Toast({ t, variant, title, message, duration }) {
  const { color, border, Icon, defaultTitle } = MAP[variant];
  const barRef = useRef(null);

  useEffect(() => {
    if (barRef.current) {
      barRef.current.style.animationDuration = `${duration}ms`;
    }
  }, [duration]);

  return (
    <div
      className={`w-full min-w-[320px] max-w-[420px] bg-white rounded-md shadow-lg grid grid-cols-[6px_auto_24px] gap-0 overflow-hidden ${border}`}
      role="status"
      aria-live="assertive"
    >
      <div
        ref={barRef}
        className={`${MAP[variant].border
          .split(" ")
          .at(-1)} h-full origin-top animate-toast-shrink`}
      />

      <div className="p-4">
        <div className="flex items-start gap-2">
          <Icon className={`h-6 w-6 ${color}`} />
          <div className="flex-1">
            <p className="text-[#101020] font-semibold text-[16px] leading-none">
              {title ?? defaultTitle}
            </p>
            <p className="text-xs font-normal text-[#656565] mt-1">{message}</p>
          </div>
        </div>
      </div>

      <button
        onClick={() => hotToast.dismiss(t.id)}
        className="self-start p-2 text-[#656565] hover:text-black"
        aria-label="Close"
        type="button"
      >
        <XMarkIcon className="h-5 w-5" />
      </button>

      <style jsx global>{`
        @keyframes toast-shrink {
          from {
            transform: scaleY(1);
          }
          to {
            transform: scaleY(0);
          }
        }
        .animate-toast-shrink {
          animation-name: toast-shrink;
          animation-timing-function: linear;
          animation-fill-mode: forwards;
        }
      `}</style>
    </div>
  );
}

export function toast(variant, message, opts = {}) {
  const duration = opts.duration ?? 3000;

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
    { duration, position: "top-right" }
  );
}
