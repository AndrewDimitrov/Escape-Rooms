"use client";

import { useState, useEffect, useRef } from "react";
import { toast } from "@/lib/toast";
import StatCard from "./components/StatCard";
import AnalyticsCard from "./components/AnalyticsCard";
import TimeRangeSelector from "./components/TimeRangeSelector";
import { calculateTrend, calculateChange } from "@/utils/statistics";

export default function DashboardClient({ user, initialData }) {
  const [stats, setStats] = useState(initialData.stats);
  const [project, setProject] = useState(initialData.project);
  const [isLoading, setIsLoading] = useState(false);
  const hasShownToast = useRef(false);
  const [timeRange, setTimeRange] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("statsTimeRange") || "week"; // Changed from "all" to "week"
    }
    return "week"; // Changed from "all" to "week"
  });

  useEffect(() => {
    if (!project?.setupVerified && !hasShownToast.current) {
      toast(
        "warning",
        "Please complete the onboarding process to access all features.",
        {
          title: "Onboarding Required",
          duration: 7000,
        }
      );
      hasShownToast.current = true;
    }
  }, [project?.setupVerified]);

  const getFilteredStats = () => {
    if (!stats || !stats.dailyStats) return stats;

    const now = new Date();
    let daysToInclude =
      timeRange === "week"
        ? 7
        : timeRange === "month"
        ? 30
        : timeRange === "year"
        ? 365
        : 7;

    const cutoffDate = new Date(
      now.getTime() - daysToInclude * 24 * 60 * 60 * 1000
    );

    // For expired coupons, we need to look at coupons created further back
    // since they expire 7 days after creation
    const extendedLookbackDays = daysToInclude + 14; // Look back further for potential expired coupons
    const extendedCutoffDate = new Date(
      now.getTime() - extendedLookbackDays * 24 * 60 * 60 * 1000
    );

    // Get all coupons that could potentially be relevant (including those that might have expired)
    const periodsAllCoupons = (stats.coupons || []).filter(
      (coupon) => new Date(coupon.createdAt) >= extendedCutoffDate
    );

    const couponsByDay = periodsAllCoupons.reduce((acc, coupon) => {
      const dateKey = new Date(coupon.createdAt).toISOString().split("T")[0];
      acc[dateKey] = acc[dateKey] || [];
      acc[dateKey].push(coupon);
      return acc;
    }, {});

    const filteredDailyStats = stats.dailyStats
      .filter((stat) => new Date(stat.date) >= cutoffDate)
      .map((stat) => {
        const dateKey = new Date(stat.date).toISOString().split("T")[0];
        return {
          ...stat,
          coupons: (couponsByDay[dateKey] || []).map((coupon) => ({
            ...coupon,
            code: coupon.code || "",
            discountPercentage: coupon.discountPercentage || 0,
            expiresAt: coupon.expiresAt || null,
            isUsed: coupon.isUsed || false,
            usedAt: coupon.usedAt || null,
            createdAt: coupon.createdAt || stat.date,
          })),
          date: new Date(stat.date).toISOString(),
          pageViews: stat.pageViews || 0,
          gameViews: stat.gameViews || 0,
          gameCompletions: stat.gameCompletions || 0,
          noInteraction: stat.noInteraction || 0,
        };
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    return {
      ...stats,
      coupons: periodsAllCoupons, // Include all relevant coupons (including those that might be expired)
      dailyStats: filteredDailyStats,
    };
  };

  // Helper function to calculate percentage change - FIXED to allow >100%
  const calculateChange = (current, previous) => {
    if (!previous || previous === 0) {
      return current > 0 ? 100 : 0;
    }
    // Allow unlimited growth - no capping
    return Math.round(((current - previous) / previous) * 100);
  };

  // Helper function to get stats for a specific period
  const getStatsForPeriod = (stats, periodDays, offsetDays = 0) => {
    if (!stats || !stats.dailyStats) return null;

    const now = new Date();
    const endDate = new Date(now.getTime() - offsetDays * 24 * 60 * 60 * 1000);
    const startDate = new Date(
      endDate.getTime() - periodDays * 24 * 60 * 60 * 1000
    );

    const periodStats = stats.dailyStats
      .filter((stat) => {
        const statDate = new Date(stat.date);
        return statDate >= startDate && statDate < endDate;
      })
      .reduce(
        (acc, stat) => {
          acc.pageViews += stat.pageViews || 0;
          acc.gameViews += stat.gameViews || 0;
          acc.gameCompletions += stat.gameCompletions || 0;
          acc.noInteraction += stat.noInteraction || 0;
          return acc;
        },
        { pageViews: 0, gameViews: 0, gameCompletions: 0, noInteraction: 0 }
      );

    return periodStats;
  };

  // ADD THIS LINE - Define filteredStats by calling the function
  const filteredStats = getFilteredStats();

  const getCouponStats = () => {
    if (!stats || !stats.coupons) {
      return {
        generated: { current: 0, previous: 0, change: 0 },
        used: { current: 0, previous: 0, change: 0 },
        expired: { current: 0, previous: 0, change: 0 },
      };
    }

    const now = new Date();
    const currentPeriodDays =
      timeRange === "week"
        ? 7
        : timeRange === "month"
        ? 30
        : timeRange === "year"
        ? 365
        : 7;

    // For expired coupons, we need to look back further
    const lookbackDays = currentPeriodDays + 14; // Additional 14 days for expired coupons
    const currentCutoff = new Date(
      now.getTime() - currentPeriodDays * 24 * 60 * 60 * 1000
    );
    const previousCutoff = new Date(
      now.getTime() - currentPeriodDays * 2 * 24 * 60 * 60 * 1000
    );
    const extendedCutoff = new Date(
      now.getTime() - lookbackDays * 24 * 60 * 60 * 1000
    );

    // Process all coupons
    const currentPeriodStats = stats.coupons.reduce(
      (acc, coupon) => {
        const createdAt = new Date(coupon.createdAt);
        const usedAt = coupon.usedAt ? new Date(coupon.usedAt) : null;
        const expiresAt = coupon.expiresAt ? new Date(coupon.expiresAt) : null;

        // Generated in current period
        if (createdAt >= currentCutoff) {
          acc.generated++;
        }

        // Used in current period
        if (usedAt && usedAt >= currentCutoff) {
          acc.used++;
        }

        // Expired in current period
        // A coupon expires if:
        // 1. It was created 7+ days ago
        // 2. It hasn't been used
        // 3. Its expiration date falls within the current period
        if (
          !coupon.isUsed &&
          expiresAt &&
          expiresAt >= currentCutoff &&
          expiresAt <= now
        ) {
          acc.expired++;
        }

        return acc;
      },
      { generated: 0, used: 0, expired: 0 }
    );

    // Calculate previous period stats
    const previousPeriodStats = stats.coupons.reduce(
      (acc, coupon) => {
        const createdAt = new Date(coupon.createdAt);
        const usedAt = coupon.usedAt ? new Date(coupon.usedAt) : null;
        const expiresAt = coupon.expiresAt ? new Date(coupon.expiresAt) : null;

        // Generated in previous period
        if (createdAt >= previousCutoff && createdAt < currentCutoff) {
          acc.generated++;
        }

        // Used in previous period
        if (usedAt && usedAt >= previousCutoff && usedAt < currentCutoff) {
          acc.used++;
        }

        // Expired in previous period
        if (
          !coupon.isUsed &&
          expiresAt &&
          expiresAt >= previousCutoff &&
          expiresAt < currentCutoff
        ) {
          acc.expired++;
        }

        return acc;
      },
      { generated: 0, used: 0, expired: 0 }
    );

    // Calculate changes
    return {
      generated: {
        current: currentPeriodStats.generated,
        previous: previousPeriodStats.generated,
        change: calculateChange(
          currentPeriodStats.generated,
          previousPeriodStats.generated
        ),
      },
      used: {
        current: currentPeriodStats.used,
        previous: previousPeriodStats.used,
        change: calculateChange(
          currentPeriodStats.used,
          previousPeriodStats.used
        ),
      },
      expired: {
        current: currentPeriodStats.expired,
        previous: previousPeriodStats.expired,
        change: calculateChange(
          currentPeriodStats.expired,
          previousPeriodStats.expired
        ),
      },
    };
  };

  const getPeriodStats = () => {
    if (!filteredStats || !filteredStats.dailyStats) {
      return {
        totalViews: { current: 0, previous: 0, change: 0, trend: [] },
        gameViews: { current: 0, previous: 0, change: 0, trend: [] },
        completions: { current: 0, previous: 0, change: 0, trend: [] },
      };
    }

    const currentPeriodDays =
      timeRange === "week"
        ? 7
        : timeRange === "month"
        ? 30
        : timeRange === "year"
        ? 365
        : 7;

    // Get current period stats (last N days)
    const currentStats = getStatsForPeriod(stats, currentPeriodDays, 0);
    // Get previous period stats (N days before the current period)
    const previousStats = getStatsForPeriod(
      stats,
      currentPeriodDays,
      currentPeriodDays
    );

    // Get trend data for current period only
    const now = new Date();
    const cutoffDate = new Date(
      now.getTime() - currentPeriodDays * 24 * 60 * 60 * 1000
    );
    const trendData = stats.dailyStats
      .filter((stat) => new Date(stat.date) >= cutoffDate)
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    return {
      totalViews: {
        current: currentStats?.pageViews || 0,
        previous: previousStats?.pageViews || 0,
        trend: trendData.map((stat) => ({
          date: stat.date,
          value: stat.pageViews || 0,
        })),
        change: calculateChange(
          currentStats?.pageViews,
          previousStats?.pageViews
        ),
      },
      gameViews: {
        current: currentStats?.gameViews || 0,
        previous: previousStats?.gameViews || 0,
        trend: trendData.map((stat) => ({
          date: stat.date,
          value: stat.gameViews || 0,
        })),
        change: calculateChange(
          currentStats?.gameViews,
          previousStats?.gameViews
        ),
      },
      completions: {
        current: currentStats?.gameCompletions || 0,
        previous: previousStats?.gameCompletions || 0,
        trend: trendData.map((stat) => ({
          date: stat.date,
          value: stat.gameCompletions || 0,
        })),
        change: calculateChange(
          currentStats?.gameCompletions,
          previousStats?.gameCompletions
        ),
      },
    };
  };

  // Calculate the statistics
  const periodStats = getPeriodStats();
  const couponStats = getCouponStats();
  const periodLabel =
    timeRange === "week"
      ? "7 days"
      : timeRange === "month"
      ? "30 days"
      : timeRange === "year"
      ? "365 days"
      : "";

  const handleTimeRangeChange = (newRange) => {
    setTimeRange(newRange);
    localStorage.setItem("statsTimeRange", newRange);
  };

  return (
    <>
      {/* Header */}
      <header className="bg-black border-b border-[#6A7282]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold text-white">
              Statistics Overview
            </h2>
            <TimeRangeSelector
              activeRange={timeRange}
              onChange={handleTimeRangeChange}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              title="Coupons Generated"
              value={couponStats.generated.current}
              change={couponStats.generated.change}
              period={periodLabel}
              isLoading={isLoading}
              type="couponGenerated"
              stats={filteredStats}
            />
            <StatCard
              title="Coupons Used"
              value={couponStats.used.current}
              change={couponStats.used.change}
              period={periodLabel}
              isLoading={isLoading}
              type="couponUsed"
              stats={filteredStats}
            />
            <StatCard
              title="Coupons Expired"
              value={couponStats.expired.current}
              change={couponStats.expired.change}
              period={periodLabel}
              isLoading={isLoading}
              type="couponExpired"
              stats={filteredStats}
            />
          </div>

          <div className="space-y-6">
            <AnalyticsCard
              title="Events Summary"
              data={filteredStats?.dailyStats}
              period={periodLabel}
              isLoading={isLoading}
              stats={stats}
              project={project}
            />
          </div>
        </div>
      </main>
    </>
  );
}
