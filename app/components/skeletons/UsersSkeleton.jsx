"use client";

export default function UsersSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <div>
        <div className="h-8 w-48 bg-gray-800 rounded-lg mb-2"></div>
        <div className="h-4 w-96 bg-gray-800 rounded-lg"></div>
      </div>

      {/* Project Selection Skeleton */}
      <div className="flex items-center justify-between">
        <div className="h-10 w-64 bg-gray-800 rounded-lg"></div>
        <div className="h-10 w-40 bg-gray-800 rounded-lg"></div>
      </div>

      {/* Team Members List Skeleton */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 overflow-hidden">
        <div className="border-b border-gray-700 p-4">
          <div className="h-6 w-32 bg-gray-800 rounded-lg"></div>
        </div>
        <div className="divide-y divide-gray-700">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center justify-between p-4">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 bg-gray-800 rounded-full"></div>
                <div className="space-y-2">
                  <div className="h-4 w-48 bg-gray-800 rounded-lg"></div>
                  <div className="h-3 w-32 bg-gray-800 rounded-lg"></div>
                </div>
              </div>
              <div className="h-8 w-20 bg-gray-800 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
