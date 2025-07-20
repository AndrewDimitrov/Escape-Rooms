"use client";

import React from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

export default function OnboardingSkeleton() {
  return (
    <div className="flex min-h-screen bg-[#0A0A0B]">
      {/* Content area */}
      <div className="flex-1">
        {/* Header skeleton */}
        <header className="bg-[#1A1A1B] border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-white">Onboarding</h1>
          </div>
        </header>

        {/* Content skeleton */}
        <main className="max-w-3xl mx-auto px-4 py-8">
          <div className="space-y-6">
            {/* Step skeletons - matching exact height of closed steps */}
            {[1, 2].map((index) => (
              <div
                key={index}
                className="bg-[#1A1B1B] rounded-lg overflow-hidden"
              >
                <div className="flex items-center justify-between p-4">
                  <div className="flex items-center space-x-4">
                    {/* Circle without checkmark */}
                    <div className="w-6 h-6 rounded-full border-2 border-gray-600 bg-transparent" />
                    {/* Title placeholder */}
                    <div className="h-5 w-40 bg-gray-700/50 rounded animate-pulse" />
                  </div>
                  {/* Chevron placeholder */}
                  <ChevronDownIcon className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
