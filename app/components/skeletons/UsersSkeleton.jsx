"use client";

export default function UsersSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--primary-bg)] transition-colors duration-200">
      {/* Header Skeleton */}
      <header className="bg-[var(--header-bg)] border-b border-[var(--primary-border-color)]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-[var(--contrast-color)]">
            Team Management
          </h1>
        </div>
      </header>

      {/* Main Content Skeleton */}
      <div className="max-[450px]:w-[calc(100vw-3rem)]  max-w-7xl mx-auto px-4 py-8 min-w-0">
        <div className="bg-[var(--secondary-bg)] border border-[var(--primary-border-color)] rounded-lg p-6 max-md:p-2 transition-all overflow-hidden min-w-0">
          {/* Team Overview Skeleton */}
          <div className="p-8 max-md:p-3 max-sm:px-0 py-3 border-b border-[var(--primary-border-color)] bg-gradient-to-r from-[var(--components-main-bg)] to-transparent">
            <div className="flex items-center justify-between mb-6 min-w-0 animate-pulse">
              <div className="flex items-center space-x-4 max-[380px]:hidden">
                <div className="bg-emerald-500/10 p-3 rounded-xl">
                  <div className="h-8 w-8 bg-[var(--components-loading-bg)] rounded max-[380px]:hidden"></div>
                </div>
                <div className="max-sm:hidden">
                  <div className="h-7 w-40 bg-[var(--components-loading-bg)] rounded-lg mb-3"></div>
                  <div className="h-5 w-32 bg-[var(--components-loading-bg)] rounded-lg"></div>
                </div>
              </div>

              {/* Action Buttons Skeleton */}
              <div className="flex items-center space-x-3 max-[380px]:w-full">
                <div className="h-11 w-44 bg-[var(--components-loading-bg)] rounded-lg max-[380px]:w-full"></div>
              </div>
            </div>
          </div>

          {/* Members List Skeleton */}
          <div className="p-8 max-md:p-3 max-sm:px-0 py-3 animate-pulse">
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-6 bg-[var(--components-main-bg)] border border-[var(--primary-border-color)] rounded-xl"
                >
                  <div className="flex items-center space-x-4 flex-1 min-w-0">
                    <div className="relative">
                      <div className="h-14 w-14 bg-[var(--components-loading-bg)] rounded-full"></div>
                      {i === 0 && (
                        <div className="absolute -top-1 -right-1 bg-[var(--components-loading-bg)] rounded-full p-1">
                          <div className="h-3 w-3 bg-[var(--components-loading-bg)] rounded-full"></div>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-1">
                        <div className="h-6 w-32 bg-[var(--components-loading-bg)] rounded-lg"></div>
                        <div className="h-5 w-16 bg-[var(--components-loading-bg)] rounded-full flex-shrink-0"></div>
                      </div>
                      <div className="h-4 w-48 max-[420px]:w-[85%] bg-[var(--components-loading-bg)] rounded-lg mb-2"></div>
                      <div className="flex items-center space-x-4">
                        <div className="h-3 w-24 bg-[var(--components-loading-bg)] rounded-lg"></div>
                        <div className="h-3 w-1 bg-[var(--components-loading-bg)] rounded-full"></div>
                        <div className="h-3 w-12 bg-[var(--components-loading-bg)] rounded-lg"></div>
                      </div>
                    </div>
                  </div>

                  {i > 0 && (
                    <div className="flex items-center space-x-2">
                      <div className="h-9 w-9 bg-[var(--components-loading-bg)] rounded-lg max-[450px]:hidden"></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
