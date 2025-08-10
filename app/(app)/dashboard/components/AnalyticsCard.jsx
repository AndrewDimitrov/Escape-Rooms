"use client";

import { useState, useMemo } from "react";
import {
  AreaChart,
  Area,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";

export default function AnalyticsCard({
  title = "Events Summary",
  data,
  period,
  isLoading,
  stats,
  project, // Add project prop to access timezone
}) {
  const timezone = project.settings.timezone;

  // Helper function to get current date in project's timezone
  const getCurrentDateInTimezone = (timezone) => {
    const now = new Date();

    // Get the current time in the target timezone
    const timeInTimezone = new Date(
      now.toLocaleString("en-US", { timeZone: timezone })
    );

    // Fix: The above method has issues, let's use a more reliable approach
    const utcTime = now.getTime() + now.getTimezoneOffset() * 60000;
    const targetTime = new Date(utcTime + getTimezoneOffset(timezone) * 60000);

    // Let's use an even simpler approach - use Intl API
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    const parts = formatter.formatToParts(now);
    const dateStr = `${parts.find((p) => p.type === "year").value}-${
      parts.find((p) => p.type === "month").value
    }-${parts.find((p) => p.type === "day").value}T${
      parts.find((p) => p.type === "hour").value
    }:${parts.find((p) => p.type === "minute").value}:${
      parts.find((p) => p.type === "second").value
    }`;
    const correctTime = new Date(dateStr);

    return correctTime;
  };

  // Helper function to get timezone offset (fallback, but we'll use Intl API instead)
  const getTimezoneOffset = (timezone) => {
    const now = new Date();
    const utcDate = new Date(now.toLocaleString("en-US", { timeZone: "UTC" }));
    const targetDate = new Date(
      now.toLocaleString("en-US", { timeZone: timezone })
    );
    return (targetDate.getTime() - utcDate.getTime()) / (1000 * 60);
  };

  // Helper function to create a date in the project's timezone
  const createDateInTimezone = (dateStr, timezone) => {
    // Parse the date string and create a date object
    const date = new Date(dateStr + "T00:00:00");
    return date;
  };

  // --- Data Preparation ---
  const periodDays =
    period === "7 days"
      ? 7
      : period === "30 days"
      ? 30
      : period === "365 days"
      ? 365
      : 7;

  // Fill chart data for current and previous periods
  const { chartData, previousPeriodTotals } = useMemo(() => {
    if (!stats?.dailyStats?.length)
      return { chartData: [], previousPeriodTotals: null };

    // Use current date in project's timezone
    const now = getCurrentDateInTimezone(timezone);

    const filled = [];

    // Create a map for quick lookup of stats by date
    const statsMap = new Map(
      stats.dailyStats.map((stat) => [
        new Date(stat.date).toISOString().split("T")[0],
        stat,
      ])
    );

    // Fill data for current period (including today even if no data)
    for (let i = periodDays - 1; i >= 0; i--) {
      // Create date in project's timezone
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      const stat = statsMap.get(dateStr);

      const dailyData = {
        date: dateStr,
        pageViews: stat?.pageViews || 0,
        gameViews: stat?.gameViews || 0,
        gameCompletions: stat?.gameCompletions || 0,
        total:
          (stat?.pageViews || 0) +
          (stat?.gameViews || 0) +
          (stat?.gameCompletions || 0),
      };

      filled.push(dailyData);
    }

    // Calculate previous period totals for comparison
    const previousTotals = {
      pageViews: 0,
      gameViews: 0,
      gameCompletions: 0,
      total: 0,
    };
    for (let i = periodDays * 2 - 1; i >= periodDays; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      const stat = statsMap.get(dateStr);

      if (stat) {
        previousTotals.pageViews += stat.pageViews || 0;
        previousTotals.gameViews += stat.gameViews || 0;
        previousTotals.gameCompletions += stat.gameCompletions || 0;
        previousTotals.total +=
          (stat.pageViews || 0) +
          (stat.gameViews || 0) +
          (stat.gameCompletions || 0);
      }
    }

    return { chartData: filled, previousPeriodTotals: previousTotals };
  }, [stats?.dailyStats, periodDays, timezone]);

  // Dynamic Y-axis milestones - responsive for all data ranges
  const yMilestones = useMemo(() => {
    if (!chartData.length) return [0, 5, 10, 15, 20, 25];

    const maxValue = Math.max(
      ...chartData.map((d) =>
        Math.max(d.pageViews, d.gameViews, d.gameCompletions)
      )
    );

    // If maxValue is 0, return default small scale
    if (maxValue === 0) return [0, 5, 10, 15, 20, 25];

    // Helper function to create nice numbers ending in 0 or 5
    const createNiceScale = (max, targetTicks = 6) => {
      // Calculate the rough step size
      const roughStep = max / (targetTicks - 1);

      // Find the magnitude (power of 10)
      const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));

      // Normalize the rough step to 1-10 range
      const normalizedStep = roughStep / magnitude;

      // Choose a nice step that ends in 0 or 5
      let niceStep;
      if (normalizedStep <= 1) niceStep = 1;
      else if (normalizedStep <= 2) niceStep = 2;
      else if (normalizedStep <= 2.5) niceStep = 2.5;
      else if (normalizedStep <= 5) niceStep = 5;
      else niceStep = 10;

      // Scale back up
      const actualStep = niceStep * magnitude;

      // Ensure the step ends in 0 or 5 for readability
      let finalStep = actualStep;
      if (actualStep >= 10) {
        // For steps >= 10, round to nearest 5 or 10
        if (actualStep % 10 !== 0 && actualStep % 5 !== 0) {
          finalStep = Math.round(actualStep / 5) * 5;
        }
      }

      // Calculate the maximum tick value
      const maxTick = Math.ceil(max / finalStep) * finalStep;

      // Generate the ticks
      const ticks = [];
      for (let i = 0; i <= maxTick; i += finalStep) {
        ticks.push(Math.round(i));
        if (ticks.length >= 8) break; // Cap at 8 ticks for readability
      }

      return ticks.length >= 3
        ? ticks
        : [0, Math.ceil(max / 2), Math.ceil(max)];
    };

    return createNiceScale(maxValue);
  }, [chartData]);

  // Calculate growth percentage comparing current period to previous period
  const calculateGrowthPercentage = (currentValue, previousValue) => {
    // If no previous data exists
    if (!previousValue || previousValue === 0) {
      // Only return 100% if there was no previous data but there is current data
      return currentValue > 0 ? 100 : 0;
    }
    // Calculate actual percentage change - no capping
    const growth = ((currentValue - previousValue) / previousValue) * 100;
    return Math.round(growth);
  };

  // Calculate totals for current period
  const totals = chartData.reduce(
    (acc, item) => ({
      pageViews: acc.pageViews + item.pageViews,
      gameViews: acc.gameViews + item.gameViews,
      gameCompletions: acc.gameCompletions + item.gameCompletions,
      total: acc.total + item.total,
    }),
    { pageViews: 0, gameViews: 0, gameCompletions: 0, total: 0 }
  );

  // Calculate growth percentages
  const totalGrowthPercentage = calculateGrowthPercentage(
    totals.total,
    previousPeriodTotals?.total
  );
  const pageViewsGrowthPercentage = calculateGrowthPercentage(
    totals.pageViews,
    previousPeriodTotals?.pageViews
  );
  const gameViewsGrowthPercentage = calculateGrowthPercentage(
    totals.gameViews,
    previousPeriodTotals?.gameViews
  );
  const gameCompletionsGrowthPercentage = calculateGrowthPercentage(
    totals.gameCompletions,
    previousPeriodTotals?.gameCompletions
  );

  // --- Formatting helpers ---
  const formatValue = (val) => {
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `${(val / 1000).toFixed(1)}k`;
    return val?.toString();
  };

  const formatDate = (dateStr) => {
    // Create date and display it in project's timezone
    const date = new Date(dateStr);
    if (periodDays === 7) {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: timezone,
      });
    } else if (periodDays === 30) {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: timezone,
      });
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
        timeZone: timezone,
      });
    }
  };

  const getChangeColor = (changeValue) => {
    if (changeValue > 0) return "text-green-400 bg-green-400/10";
    if (changeValue < 0) return "text-red-400 bg-red-400/10";
    return "text-gray-400 bg-gray-400/10";
  };

  const formatChange = (changeValue) => {
    if (changeValue === undefined || changeValue === null || changeValue === 0)
      return null;
    const prefix = changeValue > 0 ? "+" : "";
    return `${prefix}${changeValue}%`;
  };

  if (isLoading) {
    return (
      <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 animate-pulse">
        <div className="h-4 w-24 bg-gray-700 rounded mb-6" />
        <div className="h-8 w-16 bg-gray-700 rounded mb-4" />
        <div className="h-4 w-20 bg-gray-700 rounded mb-4" />
        <div className="h-16 bg-gray-700 rounded" />
      </div>
    );
  }

  return (
    <div className="bg-[#101113] rounded-xl p-6 border border-[#23272F] hover:border-[#2A2D34] transition-all select-none">
      {/* Header with title and change badge */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-gray-200 text-sm font-medium">{title}</h3>
        {formatChange(totalGrowthPercentage) && (
          <span
            className={`text-xs font-medium px-2 py-1 rounded-md ${getChangeColor(
              totalGrowthPercentage
            )}`}
          >
            {formatChange(totalGrowthPercentage)}
          </span>
        )}
      </div>

      {/* Value - Total Events */}
      <div className="flex justify-between">
        <div className="mb-4">
          <p className="text-3xl font-bold text-white mb-2">
            {formatValue(totals.total)}
          </p>
          <p className="text-sm text-gray-400">
            Total events for the last {period || "7 days"}
          </p>
        </div>

        <div className="bg-[#1a1d21] border border-[#374151] rounded-lg p-3">
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-1 bg-gray-400 rounded"></div>
                <span className="text-gray-400 text-xs">Page Views</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white font-medium">
                  {formatValue(totals.pageViews)}
                </span>
                {formatChange(pageViewsGrowthPercentage) && (
                  <span
                    className={`text-xs font-medium px-1.5 py-0.5 rounded ${getChangeColor(
                      pageViewsGrowthPercentage
                    )}`}
                  >
                    {formatChange(pageViewsGrowthPercentage)}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-1 bg-blue-500 rounded"></div>
                <span className="text-gray-400 text-xs">Game Views</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white font-medium">
                  {formatValue(totals.gameViews)}
                </span>
                {formatChange(gameViewsGrowthPercentage) && (
                  <span
                    className={`text-xs font-medium px-1.5 py-0.5 rounded ${getChangeColor(
                      gameViewsGrowthPercentage
                    )}`}
                  >
                    {formatChange(gameViewsGrowthPercentage)}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-1 bg-cyan-500 rounded"></div>
                <span className="text-gray-400 text-xs">Game Completions</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white font-medium">
                  {formatValue(totals.gameCompletions)}
                </span>
                {formatChange(gameCompletionsGrowthPercentage) && (
                  <span
                    className={`text-xs font-medium px-1.5 py-0.5 rounded ${getChangeColor(
                      gameCompletionsGrowthPercentage
                    )}`}
                  >
                    {formatChange(gameCompletionsGrowthPercentage)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chart with multiple lines and axes */}
      {chartData && chartData.length > 0 && (
        <div className="mt-6 h-64 relative">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
            >
              <defs>
                {/* Page Views gradient (gray) */}
                <linearGradient id="colorPageViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9CA3AF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#9CA3AF" stopOpacity={0.05} />
                </linearGradient>
                {/* Game Views gradient (blue) */}
                <linearGradient id="colorGameViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1} />
                </linearGradient>
                {/* Game Completions gradient (light blue) */}
                <linearGradient
                  id="colorGameCompletions"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.1} />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#374151"
                strokeDasharray="1 1"
                horizontal={true}
                vertical={false}
                opacity={0.5}
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                stroke="#6b7280"
                fontSize={11}
                axisLine={false}
                tickLine={false}
                dy={10}
                interval={
                  periodDays === 7
                    ? 0
                    : periodDays === 30
                    ? 4
                    : "preserveStartEnd"
                }
              />

              <YAxis
                ticks={yMilestones}
                stroke="#6b7280"
                fontSize={11}
                tickFormatter={formatValue}
                axisLine={false}
                tickLine={false}
                width={50}
                domain={[0, Math.max(...yMilestones)]}
              />

              {/* Game Completions - Light blue area */}
              <Area
                type="linear"
                dataKey="gameCompletions"
                stroke="#06B6D4"
                fill="url(#colorGameCompletions)"
                strokeWidth={2}
                dot={false}
              />

              {/* Game Views - Blue area */}
              <Area
                type="linear"
                dataKey="gameViews"
                stroke="#3B82F6"
                fill="url(#colorGameViews)"
                strokeWidth={2}
                dot={false}
              />

              {/* Page Views - Gray area */}
              <Area
                type="linear"
                dataKey="pageViews"
                stroke="#9CA3AF"
                fill="url(#colorPageViews)"
                strokeWidth={2}
                dot={false}
                activeDot={{
                  r: 4,
                  stroke: "#9CA3AF",
                  strokeWidth: 2,
                  fill: "#101113",
                }}
              />

              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const data = payload[0].payload;
                  return (
                    <div className="bg-[#101113] border border-[#374151] rounded-lg p-4 shadow-xl min-w-[140px]">
                      <p className="text-sm text-gray-200 font-medium mb-3">
                        {formatDate(label)}
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-8">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                            <span className="text-xs text-gray-400">
                              Page Views
                            </span>
                          </div>
                          <span className="text-sm text-white font-medium">
                            {formatValue(data.pageViews)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-8">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                            <span className="text-xs text-gray-400">
                              Game Views
                            </span>
                          </div>
                          <span className="text-sm text-white font-medium">
                            {formatValue(data.gameViews)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-8">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-cyan-500"></div>
                            <span className="text-xs text-gray-400">
                              Game Completions
                            </span>
                          </div>
                          <span className="text-sm text-white font-medium">
                            {formatValue(data.gameCompletions)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }}
                cursor={{
                  stroke: "#6b7280",
                  strokeWidth: 1,
                  strokeDasharray: "2 2",
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
