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
          borderRadius: 8,
          padding: 0,
          overflow: "hidden",
        },
      }}
    />
  );
}
