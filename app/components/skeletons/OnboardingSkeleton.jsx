"use client";

export default function UsersSkeleton() {
  return (
    <div className="zoom">
      {/* Header Skeleton */}
      <header className="bg-[var(--header-bg)] border-b border-[var(--primary-border-color)]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="w-32 h-8 bg-[var(--components-loading-bg)] rounded-md animate-pulse"></div>
        </div>
      </header>

      {/* Content Skeleton */}
      <main className="max-[500px]:w-[calc(100vw-4rem)] max-w-3xl mx-auto max-sm:px-2 px-4 max-sm:py-4 py-8">
        <div className="h-11.5 mb-6 rounded-lg bg-[var(--components-loading-bg)] animate-pulse"></div>
        <div className="space-y-6">
          {/* Step 1 Skeleton */}
          <div className="bg-[var(--modal-bg)] border border-[var(--modal-border)] rounded-xl shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-blue-600/10 border-b border-[var(--modal-border)]">
              <div className="p-6 max-sm:p-3 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 max-[530px]:size-10 bg-[var(--components-loading-bg)] rounded-xl animate-pulse"></div>
                  <div className="space-y-2">
                    <div className="w-48 max-[530px]:w-28 max-[380px]:w-20 h-6 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                    <div className="w-64 max-[530px]:w-40 max-[380px]:w-28 h-4 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                  </div>
                </div>
                <div className="w-6 h-6 bg-[var(--components-loading-bg)] rounded-full animate-pulse"></div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 max-sm:p-3 space-y-8">
              {/* Website URL */}
              <div className="space-y-3">
                <div className="w-32 h-4 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                <div className="w-full h-12 bg-[var(--components-loading-bg)] rounded-lg animate-pulse"></div>
              </div>

              {/* Popup Settings */}
              <div className="bg-[var(--modal-secondary-bg)]/50 rounded-xl p-6 max-sm:p-3 border border-[var(--modal-border)]">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-8 h-8 bg-[var(--components-loading-bg)] rounded-lg animate-pulse"></div>
                  <div className="w-32 h-6 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                </div>

                <div className="space-y-6">
                  <div className="p-4 bg-[var(--modal-bg)] rounded-lg border border-[var(--modal-border)]">
                    <div className="flex items-start space-x-4">
                      <div className="w-5 h-5 bg-[var(--components-loading-bg)] rounded mt-1 animate-pulse"></div>
                      <div className="flex-1 space-y-2">
                        <div className="w-40 max-[530px]:w-auto h-5 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                        <div className="w-72 max-[530px]:w-auto h-4 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-[var(--modal-bg)] rounded-lg border border-[var(--modal-border)]">
                    <div className="flex items-start space-x-4">
                      <div className="w-5 h-5 bg-[var(--components-loading-bg)] rounded mt-1 animate-pulse"></div>
                      <div className="flex-1 space-y-2">
                        <div className="w-36 max-[530px]:w-auto h-5 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                        <div className="w-64 max-[530px]:w-auto h-4 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[var(--modal-secondary-bg)]/50 rounded-xl p-6 max-sm:p-3 border border-[var(--modal-border)]">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-8 h-8 bg-[var(--components-loading-bg)] rounded-lg animate-pulse"></div>
                  <div className="w-42 h-6 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                </div>

                <div className="flex items-center space-x-3 w-128 max-w-full h-4 mb-4 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>

                <div className="space-y-2">
                  <div className="p-3 bg-[var(--modal-bg)] rounded-lg border border-[var(--modal-border)]">
                    <div className="flex items-start space-x-4">
                      <div className="flex justify-between items-center flex-1">
                        <div className="w-40 max-[530px]:w-auto h-5 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                        <div className="h-8 w-14 p-2 rounded-full bg-[var(--components-loading-bg)] animate-pulse"></div>
                      </div>
                    </div>
                  </div>

                  <div className="w-full h-12 bg-[var(--components-loading-bg)] rounded-lg animate-pulse"></div>

                  <div className="w-44 h-6 mt-3 bg-[var(--components-loading-bg)] rounded-lg animate-pulse"></div>
                </div>
              </div>

              {/* Coupon Settings */}
              <div className="bg-[var(--coupons-green-bg)] rounded-xl p-6 max-sm:p-3 border border-green-500/20">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-8 h-8 bg-[var(--components-loading-bg)] rounded-lg animate-pulse"></div>
                  <div className="w-44 h-6 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-sm:p-3">
                  <div className="space-y-3">
                    <div className="w-32 h-4 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                    <div className="w-full h-12 bg-[var(--components-loading-bg)] rounded-lg animate-pulse"></div>
                  </div>

                  <div className="space-y-3">
                    <div className="w-28 h-4 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                    <div className="w-full h-12 bg-[var(--components-loading-bg)] rounded-lg animate-pulse"></div>
                  </div>
                </div>
              </div>

              {/* Button */}
              <div className="flex justify-end pt-4">
                <div className="w-40 h-12 bg-[var(--components-loading-bg)] rounded-lg animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Step 2 Skeleton */}
          <div className="bg-[var(--modal-bg)] border border-[var(--modal-border)] rounded-xl shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-green-600/10 via-blue-600/10 to-green-600/10 border-b border-[var(--modal-border)]">
              <div className="p-6 max-sm:p-3 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-[var(--components-loading-bg)] rounded-xl animate-pulse"></div>
                  <div className="space-y-2">
                    <div className="w-44 max-[530px]:w-32 max-[380px]:w-24 h-6 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                    <div className="w-52 max-[530px]:w-42 max-[380px]:w-30 h-4 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                </div>
              </div>
            </div>

            {/* Locked Content Indicator */}
            <div className="p-6 max-sm:p-3">
              <div className="bg-[var(--modal-secondary-bg)]/50 rounded-xl p-8 border border-[var(--modal-border)] text-center">
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <div className="w-5 h-5 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                  <div className="w-48 h-5 bg-[var(--components-loading-bg)] rounded animate-pulse"></div>
                </div>
                <div className="w-80 max-[530px]:w-auto h-4 bg-[var(--components-loading-bg)] rounded animate-pulse mx-auto"></div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
