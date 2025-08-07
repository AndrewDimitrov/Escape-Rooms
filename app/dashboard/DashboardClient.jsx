"use client";

import { useState, useEffect, useRef } from "react";
import { toast } from "@/lib/toast";
import StatCard from "./components/StatCard";
import StatBox from "./components/StatBox";
import TimeRangeSelector from "./components/TimeRangeSelector";
import Sidebar from "@/components/Sidebar";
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
        : 7; // Default to 7 days

    const cutoffDate = new Date(
      now.getTime() - daysToInclude * 24 * 60 * 60 * 1000
    );
    const filteredDailyStats = stats.dailyStats
      .filter((stat) => new Date(stat.date) >= cutoffDate)
      .sort((a, b) => new Date(a.date) - new Date(b.date)); // Ensure chronological order

    // Aggregate daily stats
    const aggregated = filteredDailyStats.reduce(
      (acc, stat) => ({
        totalPageViews: (acc.totalPageViews || 0) + stat.pageViews,
        totalGameViews: (acc.totalGameViews || 0) + stat.gameViews,
        totalGameCompletions:
          (acc.totalGameCompletions || 0) + stat.gameCompletions,
        noInteraction: (acc.noInteraction || 0) + stat.noInteraction,
        coupons: [...(acc.coupons || []), ...(stat.coupons || [])],
        dailyStats: [...(acc.dailyStats || []), stat],
      }),
      { dailyStats: [] }
    );

    return {
      ...stats,
      ...aggregated,
      dailyStats: filteredDailyStats,
    };
  };

  const handleTimeRangeChange = (newRange) => {
    setTimeRange(newRange);
    localStorage.setItem("statsTimeRange", newRange);
  };

  useEffect(() => {
    fetchStats();
  }, [project?._id, timeRange]);

  const fetchStats = async () => {
    if (isLoading || !project?._id) return;

    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/projects/${project._id}/statistics?timeRange=${timeRange}`
      );
      if (response.ok) {
        const newStats = await response.json();
        setStats(newStats);
      }
    } catch (error) {
      console.error("Error fetching statistics:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredStats = getFilteredStats();

  const getStatsForPeriod = (stats, days, skipDays = 0) => {
    if (!stats?.dailyStats) return null;

    const now = new Date();
    const endDate = new Date(now.getTime() - skipDays * 24 * 60 * 60 * 1000);
    const cutoffDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000);

    return stats.dailyStats
      .filter((stat) => {
        const statDate = new Date(stat.date);
        return statDate >= cutoffDate && statDate <= endDate;
      })
      .reduce(
        (acc, stat) => ({
          pageViews: (acc.pageViews || 0) + stat.pageViews,
          gameViews: (acc.gameViews || 0) + stat.gameViews,
          gameCompletions: (acc.gameCompletions || 0) + stat.gameCompletions,
        }),
        {}
      );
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
      .sort((a, b) => new Date(a.date) - new Date(b.date)); // Chronological order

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

  const periodStats = getPeriodStats();
  const periodLabel =
    timeRange === "week"
      ? "7 days"
      : timeRange === "month"
      ? "30 days"
      : timeRange === "year"
      ? "365 days"
      : "";

  return (
    <div className="flex min-h-screen bg-[#080808]">
      <Sidebar />
      <div className="flex-1">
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
              <h2 className="text-xl font-semibold text-white">
                Statistics Overview
              </h2>
              <TimeRangeSelector
                activeRange={timeRange}
                onChange={handleTimeRangeChange}
              />
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard
                title="Total Views"
                value={periodStats.totalViews?.current || 0}
                change={periodStats.totalViews?.change}
                trend={periodStats.totalViews?.trend || []}
                period={periodLabel}
                isLoading={isLoading}
              />
              <StatCard
                title="Game Views"
                value={periodStats.gameViews.current}
                change={periodStats.gameViews.change}
                trend={periodStats.gameViews.trend}
                period={periodLabel}
                isLoading={isLoading}
              />
              <StatCard
                title="Game Completions"
                value={periodStats.completions.current}
                change={periodStats.completions.change}
                trend={periodStats.completions.trend}
                period={periodLabel}
                isLoading={isLoading}
              />
            </div>

            {/* Overall Statistics */}
            <div className="bg-[#1A1A1B] rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-6">
                Overall Statistics
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatBox
                  title="Total Views"
                  value={filteredStats.totalPageViews}
                  isLoading={isLoading}
                />
                <StatBox
                  title="Total Game Views"
                  value={filteredStats.totalGameViews}
                  isLoading={isLoading}
                />
                <StatBox
                  title="Game Completions"
                  value={filteredStats.totalGameCompletions}
                  isLoading={isLoading}
                />
                <StatBox
                  title="No Interaction"
                  value={filteredStats.noInteraction}
                  isLoading={isLoading}
                />
              </div>
            </div>

            {/* Daily Statistics */}
            <div className="bg-[#1A1A1B] rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-6">
                Daily Statistics
              </h2>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="text-left text-gray-400">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Page Views</th>
                      <th className="py-3 px-4">Game Views</th>
                      <th className="py-3 px-4">Completions</th>
                      <th className="py-3 px-4">No Interaction</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStats.dailyStats.map((stat, index) => (
                      <tr key={index} className="border-t border-white/10">
                        <td className="py-3 px-4 text-white">
                          {new Date(stat.date).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-white">
                          {stat.pageViews}
                        </td>
                        <td className="py-3 px-4 text-white">
                          {stat.gameViews}
                        </td>
                        <td className="py-3 px-4 text-white">
                          {stat.gameCompletions}
                        </td>
                        <td className="py-3 px-4 text-white">
                          {stat.noInteraction}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
