"use client";

import { useMemo } from "react";
import {
  AreaChart,
  Area,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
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
  const getTodaysDateStringInTimezone = (timezone) => {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return formatter.format(now); // Returns YYYY-MM-DD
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

    // Get today's date in the project timezone as a string
    const todayInTimezone = getTodaysDateStringInTimezone(timezone);

    const filled = [];

    // Create a map for quick lookup of stats by date
    const statsMap = new Map(
      stats.dailyStats.map((stat) => [
        new Date(stat.date).toISOString().split("T")[0],
        stat,
      ])
    );

    // Fill data for current period (including today)
    for (let i = periodDays - 1; i >= 0; i--) {
      let dateStr;

      if (i === 0) {
        // For today (i = 0), use the timezone-aware date
        dateStr = todayInTimezone;
      } else {
        // For other days, calculate backwards from today
        const date = new Date(todayInTimezone);
        date.setDate(date.getDate() - i);
        dateStr = date.toISOString().split("T")[0];
      }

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

    // Calculate previous period totals using the same logic
    const previousTotals = {
      pageViews: 0,
      gameViews: 0,
      gameCompletions: 0,
      total: 0,
    };

    for (let i = periodDays * 2 - 1; i >= periodDays; i--) {
      const date = new Date(todayInTimezone);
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
    const date = new Date(dateStr);

    if (periodDays === 7) {
      // 7 days: "Aug 12"
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: timezone,
      });
    } else if (periodDays === 30) {
      // 30 days: "Aug 12" - show more dates than before
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: timezone,
      });
    } else {
      // Change from "Jul 20, '25" to "20 Jul"
      return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        timeZone: timezone,
      });
    }
  };

  const getChangeColor = (changeValue) => {
    if (changeValue > 0)
      return "text-[var(--dashboard-positive-text)] bg-[var(--dashboard-positive-background)]";
    if (changeValue < 0) return "text-red-500 bg-red-400/15";
    return "text-gray-500 bg-gray-400/15";
  };

  const formatChange = (changeValue) => {
    if (changeValue === undefined || changeValue === null) return null;
    const prefix = changeValue > 0 ? "+" : "";
    return `${prefix}${changeValue}%`;
  };

  if (isLoading) {
    return (
      <div className="bg-[var(--components-main-bg)] rounded-xl p-6 max-[420px]:p-4 border border-gray-800 animate-pulse">
        <div className="flex justify-between mb-6.5">
          <h3 className="text-[var(--components-main-color)] text-sm font-medium">
            {title}
          </h3>
          <div className="h-4.5 w-13 bg-[var(--components-loading-bg)] rounded" />
        </div>

        <div className="flex justify-between ">
          <div>
            <div className="h-7 w-16 bg-[var(--components-loading-bg)] rounded mb-4" />
            <div className="h-4 w-20 bg-[var(--components-loading-bg)] rounded mb-4" />
          </div>
          <div className="w-64 h-26 bg-[var(--components-loading-bg)] rounded-lg max-sm:hidden"></div>
        </div>

        <div className="my-3.5 mx-7 h-52 bg-[var(--components-loading-bg)] rounded mt-6" />
      </div>
    );
  }

  return (
    <div className="bg-[var(--components-main-bg)] rounded-xl p-6 max-[420px]:p-4 border border-gray-800 hover:border-gray-700 transition-all select-none">
      {/* Header with title and change badge */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-[var(--components-main-color)] font-medium">
          {title}
        </h3>
        {formatChange(totalGrowthPercentage) && (
          <span
            className={`text-xs font-medium px-2 py-1 pb-0.5 rounded-md ${getChangeColor(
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
          <p className="text-3xl font-bold text-[var(--contrast-color)] mb-2">
            {formatValue(totals.total)}
          </p>
          <p className="text-sm text-[var(--components-main-color)]">
            Total events for the last {period || "7 days"}
          </p>
        </div>

        <div className="bg-[var(--coupon-modal-bg)] border border-[#374151] rounded-lg p-3 max-sm:hidden">
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-1 bg-[var(--secondary-text)] rounded"></div>
                <span className="text-[var(--components-main-color)] text-xs">
                  Page Views
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[var(--contrast-color)] font-medium">
                  {formatValue(totals.pageViews)}
                </span>
                {formatChange(pageViewsGrowthPercentage) && (
                  <span
                    className={`text-xs font-medium px-1.5 py-1 pb-0.5 rounded ${getChangeColor(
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
                <span className="text-[var(--components-main-color)] text-xs">
                  Game Views
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[var(--contrast-color)] font-medium">
                  {formatValue(totals.gameViews)}
                </span>
                {formatChange(gameViewsGrowthPercentage) && (
                  <span
                    className={`text-xs font-medium px-1.5 py-1 pb-0.5 rounded ${getChangeColor(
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
                <span className="text-[var(--components-main-color)] text-xs">
                  Game Completions
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[var(--contrast-color)] font-medium">
                  {formatValue(totals.gameCompletions)}
                </span>
                {formatChange(gameCompletionsGrowthPercentage) && (
                  <span
                    className={`text-xs font-medium px-1.5 py-1 pb-0.5 rounded ${getChangeColor(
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
                className="max-sm:hidden"
                fontSize={11}
                axisLine={false}
                tickLine={false}
                dy={10}
                interval={
                  periodDays === 7
                    ? 0
                    : periodDays === 30
                    ? 3 // Shows ~8 dates
                    : 29 // Shows ~13 dates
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
                  fill:
                    getComputedStyle(document.documentElement).getPropertyValue(
                      "--primary-bg"
                    ) || "#ffffff",
                  style: { outline: "none" },
                }}
              />

              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const data = payload[0].payload;

                  // Format the label date properly - just show the actual date
                  const displayDate = new Date(label).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: periodDays === 365 ? "numeric" : undefined,
                      timeZone: timezone,
                    }
                  );

                  return (
                    <div className="bg-[var(--coupon-modal-bg)] border border-[#374151] rounded-lg p-4 max-[375px]:p-2 shadow-xl min-w-[140px]">
                      <p className="text-sm text-[var(--color-dashboard-component))] font-medium mb-3">
                        {displayDate}
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-8">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-[var(--secondary-text)]"></div>
                            <span className="text-xs text-[var(--components-main-color)]">
                              Page Views
                            </span>
                          </div>
                          <span className="text-sm text-[var(--contrast-color)] font-medium">
                            {formatValue(data.pageViews)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-8">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                            <span className="text-xs text-[var(--components-main-color)]">
                              Game Views
                            </span>
                          </div>
                          <span className="text-sm text-[var(--contrast-color)] font-medium">
                            {formatValue(data.gameViews)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-8">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-cyan-500"></div>
                            <span className="text-xs text-[var(--components-main-color)]">
                              Game Completions
                            </span>
                          </div>
                          <span className="text-sm text-[var(--contrast-color)] font-medium">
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
