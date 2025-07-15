"use client";

import { signOut } from "next-auth/react";

export default function ButtonLogout() {
  return (
    <button
      onClick={() => signOut()}
      className="px-3 py-1 text-sm font-medium text-white bg-red-500/10 hover:bg-red-500/20 rounded-md transition-colors"
    >
      Sign Out
    </button>
  );
}
