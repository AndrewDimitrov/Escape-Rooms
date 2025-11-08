"use client";

import { useState, useEffect, useRef } from "react";
import { toast } from "@/lib/toast";
import StatCard from "./components/StatCard";
import AnalyticsCard from "./components/AnalyticsCard";
import TimeRangeSelector from "./components/TimeRangeSelector";
import { calculateTrend, calculateChange } from "@/utils/statistics";

export default function DashboardClient({ user, initialData }) {
  const stats = initialData.stats;
  const project = initialData.project;
  const [isLoading, setIsLoading] = useState(true);
  const hasShownToast = useRef(false);
  const [timeRange, setTimeRange] = useState("week"); // default value only

  // Run on client after mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("statsTimeRange");
      if (stored) setTimeRange(stored);
    }

    setIsLoading(false);
  }, []);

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

    const extendedLookbackDays = daysToInclude + 7;
    const extendedCutoffDate = new Date(
      now.getTime() - extendedLookbackDays * 24 * 60 * 60 * 1000
    );

    // Get all coupons that could potentially be relevant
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
            discountType: coupon.discountType || "fixed",
            discountValue: coupon.discountValue || 0,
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
      coupons: periodsAllCoupons,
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
        avgTimeSpent: { current: 0, previous: 0, change: 0 },
        bounceRate: { current: 0, previous: 0, change: 0 },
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

    const currentCutoff = new Date(
      now.getTime() - currentPeriodDays * 24 * 60 * 60 * 1000
    );
    const previousCutoff = new Date(
      now.getTime() - currentPeriodDays * 2 * 24 * 60 * 60 * 1000
    );

    // Process coupons for generated stats
    const currentPeriodCoupons = stats.coupons.reduce(
      (acc, coupon) => {
        const createdAt = new Date(coupon.createdAt);

        if (createdAt >= currentCutoff) {
          acc.generated++;
        }

        return acc;
      },
      { generated: 0 }
    );

    const previousPeriodCoupons = stats.coupons.reduce(
      (acc, coupon) => {
        const createdAt = new Date(coupon.createdAt);

        if (createdAt >= previousCutoff && createdAt < currentCutoff) {
          acc.generated++;
        }

        return acc;
      },
      { generated: 0 }
    );

    const currentDailyStats =
      stats.dailyStats?.filter((stat) => {
        const statDate = new Date(stat.date);
        return statDate >= currentCutoff && statDate <= now;
      }) || [];

    const previousDailyStats =
      stats.dailyStats?.filter((stat) => {
        const statDate = new Date(stat.date);
        return statDate >= previousCutoff && statDate < currentCutoff;
      }) || [];

    // DEBUG: Let's see what we're working with
    console.log("=== DEBUG AVG TIME SPENT ===");
    console.log("Current period days:", currentPeriodDays);
    console.log("Current daily stats count:", currentDailyStats.length);

    // Collect and filter valid times (>= 15 minutes = 900 seconds)
    const currentValidTimes = [];
    currentDailyStats.forEach((stat) => {
      if (
        stat.dailyAdditionalTimeSpent &&
        Array.isArray(stat.dailyAdditionalTimeSpent)
      ) {
        console.log(
          `Day ${new Date(stat.date).toISOString().split("T")[0]}:`,
          stat.dailyAdditionalTimeSpent
        );
        stat.dailyAdditionalTimeSpent.forEach((time) => {
          const minutes = Math.round(time / 60);
          console.log(
            `  Time: ${time}s (${minutes}min) - Valid: ${
              time >= 60 && time <= 600
            }`
          );
          // Filter: between 0-15 minutes (0-900 seconds)
          if (time >= 0 && time <= 900) {
            currentValidTimes.push(time);
          }
        });
      }
    });

    console.log("Current valid times:", currentValidTimes);
    console.log("Current valid times count:", currentValidTimes.length);

    const previousValidTimes = [];
    previousDailyStats.forEach((stat) => {
      if (
        stat.dailyAdditionalTimeSpent &&
        Array.isArray(stat.dailyAdditionalTimeSpent)
      ) {
        stat.dailyAdditionalTimeSpent.forEach((time) => {
          // Filter: between 1-10 minutes (60-600 seconds)
          if (time >= 0 && time <= 900) {
            previousValidTimes.push(time);
          }
        });
      }
    });

    console.log("Previous valid times count:", previousValidTimes.length);

    // Calculate average in SECONDS
    const currentAvgSeconds =
      currentValidTimes.length > 0
        ? Math.round(
            currentValidTimes.reduce((sum, time) => sum + time, 0) /
              currentValidTimes.length
          )
        : 0;

    const previousAvgSeconds =
      previousValidTimes.length > 0
        ? Math.round(
            previousValidTimes.reduce((sum, time) => sum + time, 0) /
              previousValidTimes.length
          )
        : 0;

    console.log(
      "Current average seconds:",
      currentAvgSeconds,
      `(${Math.round(currentAvgSeconds / 60)} minutes)`
    );
    console.log(
      "Previous average seconds:",
      previousAvgSeconds,
      `(${Math.round(previousAvgSeconds / 60)} minutes)`
    );

    const timeSpentChange =
      previousAvgSeconds !== 0
        ? Math.round(
            ((currentAvgSeconds - previousAvgSeconds) / previousAvgSeconds) *
              100
          )
        : currentAvgSeconds > 0
        ? 100
        : 0;

    console.log("Time spent change:", timeSpentChange + "%");
    console.log("=== END DEBUG ===");

    // Calculate bounce rate
    const currentTotalViews = currentDailyStats.reduce(
      (sum, day) => sum + (day.gameViews || 0),
      0
    );
    const currentTotalBounces = currentDailyStats.reduce(
      (sum, day) => sum + (day.noInteraction || 0),
      0
    );

    const previousTotalViews = previousDailyStats.reduce(
      (sum, day) => sum + (day.gameViews || 0),
      0
    );
    const previousTotalBounces = previousDailyStats.reduce(
      (sum, day) => sum + (day.noInteraction || 0),
      0
    );

    const currentBounceRate =
      currentTotalViews > 0
        ? Math.round((currentTotalBounces / currentTotalViews) * 100)
        : 0;

    const previousBounceRate =
      previousTotalViews > 0
        ? Math.round((previousTotalBounces / previousTotalViews) * 100)
        : 0;

    const bounceRateChange =
      previousBounceRate !== 0
        ? Math.round(
            ((previousBounceRate - currentBounceRate) / previousBounceRate) *
              100
          )
        : 0;

    return {
      generated: {
        current: currentPeriodCoupons.generated,
        previous: previousPeriodCoupons.generated,
        change: calculateChange(
          currentPeriodCoupons.generated,
          previousPeriodCoupons.generated
        ),
      },
      avgTimeSpent: {
        current: currentAvgSeconds,
        previous: previousAvgSeconds,
        change: timeSpentChange,
      },
      bounceRate: {
        current: currentBounceRate,
        previous: previousBounceRate,
        change: bounceRateChange,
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
    <div className="zoom">
      {/* Header */}
      <header className="bg-[var(--header-bg)] border-b border-[var(--primary-border-color)]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-[var(--contrast-color)]">
            Dashboard
          </h1>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="space-y-8">
          <div className="flex justify-between items-center max-md:justify-end">
            <h2 className="text-2xl font-semibold text-[var(--contrast-color)] max-md:hidden">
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
              project={project}
            />
            <StatCard
              title="Avg. Time Spent"
              value={couponStats.avgTimeSpent.current}
              change={couponStats.avgTimeSpent.change}
              period={periodLabel}
              isLoading={isLoading}
              type="avgTimeSpent"
              stats={filteredStats}
              project={project}
            />
            <StatCard
              title="Bounce Rate"
              value={couponStats.bounceRate.current}
              change={couponStats.bounceRate.change}
              period={periodLabel}
              isLoading={isLoading}
              type="bounceRate"
              stats={filteredStats}
              project={project}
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
    </div>
  );
}
