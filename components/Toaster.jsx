"use client";

import { Toaster as HotToaster } from "react-hot-toast";

export default function Toaster() {
  return (
    <HotToaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          background: "#1f2937",
          color: "#fff",
          zIndex: 100001,
        },
        success: {
          iconTheme: {
            primary: "#10b981",
            secondary: "#1f2937",
          },
        },
        error: {
          iconTheme: {
            primary: "#ef4444",
            secondary: "#1f2937",
          },
        },
      }}
    />
  );
}
