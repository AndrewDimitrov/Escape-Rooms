"use client";

import { useState, useMemo, useEffect } from "react";
import { Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";

const formatChange = (changeValue, type) => {
  if (changeValue === undefined || changeValue === null) return null;

  // Non-coupons (like bounceRate): invert
  let adjustedValue = type?.startsWith("coupon") ? changeValue : -changeValue;
  if (type === "avgTimeSpent") {
    adjustedValue = changeValue;
  }

  const prefix = adjustedValue > 0 ? "+" : "";
  return `${prefix}${Math.round(adjustedValue)}%`;
};

export default function StatCard({
  title,
  value,
  change,
  trend,
  period,
  isLoading,
  type, // New prop to determine if it's a coupon type
  stats, // Raw stats data for coupon processing
  project, // Add project prop for timezone
}) {
  const [isHovering, setIsHovering] = useState(false);

  // Get timezone from project settings, fallback to UTC
  const timezone = project?.settings?.timezone || "UTC";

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

  // Determine period days
  const periodDays =
    period === "7 days"
      ? 7
      : period === "30 days"
      ? 30
      : period === "365 days"
      ? 365
      : 7;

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

  // Process data and calculate totals/changes based on type
  const { chartData, calculatedTotal, calculatedChange } = useMemo(() => {
    // Get today's date in the project timezone as a string
    const todayInTimezone = getTodaysDateStringInTimezone(timezone);

    if (type === "avgTimeSpent") {
      const filled = [];

      // Fill data for current period - calculate daily averages
      for (let i = periodDays - 1; i >= 0; i--) {
        let dateStr;
        if (i === 0) {
          dateStr = todayInTimezone;
        } else {
          const date = new Date(todayInTimezone);
          date.setDate(date.getDate() - i);
          dateStr = date.toISOString().split("T")[0];
        }

        const stat = stats.dailyStats.find((s) => {
          const statDate = new Date(s.date).toISOString().split("T")[0];
          return statDate === dateStr;
        });

        // Get valid times for this day only
        const validTimesForDay = [];
        if (
          stat &&
          stat.dailyAdditionalTimeSpent &&
          Array.isArray(stat.dailyAdditionalTimeSpent)
        ) {
          stat.dailyAdditionalTimeSpent.forEach((time) => {
            if (time >= 0 && time <= 900) {
              validTimesForDay.push(time);
            }
          });
        }

        // Calculate daily average in SECONDS
        const dailyAvgSeconds =
          validTimesForDay.length > 0
            ? Math.round(
                validTimesForDay.reduce((sum, t) => sum + t, 0) /
                  validTimesForDay.length
              )
            : 0;

        filled.push({
          date: dateStr,
          value: dailyAvgSeconds,
        });
      }

      const validDailyAverages = filled
        .map((day) => day.value)
        .filter((v) => v > 0);

      const currentPeriodAvg =
        validDailyAverages.length > 0
          ? Math.round(
              validDailyAverages.reduce((sum, v) => sum + v, 0) /
                validDailyAverages.length
            )
          : 0;

      // Calculate previous period average
      const previousFilled = [];
      for (let i = periodDays * 2 - 1; i >= periodDays; i--) {
        const date = new Date(todayInTimezone);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split("T")[0];

        const stat = stats.dailyStats.find((s) => {
          const statDate = new Date(s.date).toISOString().split("T")[0];
          return statDate === dateStr;
        });

        const validTimesForDay = [];
        if (
          stat &&
          stat.dailyAdditionalTimeSpent &&
          Array.isArray(stat.dailyAdditionalTimeSpent)
        ) {
          stat.dailyAdditionalTimeSpent.forEach((time) => {
            if (time >= 0 && time <= 900) {
              validTimesForDay.push(time);
            }
          });
        }

        const dailyAvgSeconds =
          validTimesForDay.length > 0
            ? Math.round(
                validTimesForDay.reduce((sum, t) => sum + t, 0) /
                  validTimesForDay.length
              )
            : 0;

        previousFilled.push({
          date: dateStr,
          value: dailyAvgSeconds,
        });
      }

      const previousValidAverages = previousFilled
        .map((day) => day.value)
        .filter((v) => v > 0);

      const previousPeriodAvg =
        previousValidAverages.length > 0
          ? Math.round(
              previousValidAverages.reduce((sum, v) => sum + v, 0) /
                previousValidAverages.length
            )
          : 0;

      const growthPercentage = calculateGrowthPercentage(
        currentPeriodAvg,
        previousPeriodAvg
      );

      return {
        chartData: filled,
        calculatedTotal: currentPeriodAvg,
        calculatedChange: growthPercentage,
      };
    }

    if (type === "bounceRate") {
      const statsMap = new Map();
      stats.dailyStats.forEach((stat) => {
        const dateStr = new Date(stat.date).toISOString().split("T")[0];
        if (statsMap.has(dateStr)) {
          const existing = statsMap.get(dateStr);
          statsMap.set(dateStr, {
            ...existing,
            gameViews: (existing.gameViews || 0) + (stat.gameViews || 0),
            noInteraction:
              (existing.noInteraction || 0) + (stat.noInteraction || 0),
          });
        } else {
          statsMap.set(dateStr, { ...stat });
        }
      });

      const filled = [];
      for (let i = periodDays - 1; i >= 0; i--) {
        let dateStr;
        if (i === 0) {
          dateStr = todayInTimezone;
        } else {
          const date = new Date(todayInTimezone);
          date.setDate(date.getDate() - i);
          dateStr = date.toISOString().split("T")[0];
        }

        const stat = statsMap.get(dateStr);
        let dailyBounceRate = 0;
        if (stat?.gameViews > 0) {
          dailyBounceRate = Math.round(
            ((stat.noInteraction || 0) / stat.gameViews) * 100
          );
        }

        filled.push({
          date: dateStr,
          value: dailyBounceRate,
        });
      }

      const validDays = filled.filter((day) => day.value > 0);
      const currentPeriodAvg =
        validDays.length > 0
          ? Math.round(
              validDays.reduce((sum, day) => sum + day.value, 0) /
                validDays.length
            )
          : 0;

      // Calculate previous period average bounce rate
      const previousFilled = [];
      for (let i = periodDays * 2 - 1; i >= periodDays; i--) {
        const date = new Date(todayInTimezone);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split("T")[0];

        const stat = statsMap.get(dateStr);
        let dailyBounceRate = 0;
        if (stat?.gameViews > 0) {
          dailyBounceRate = Math.round(
            ((stat.noInteraction || 0) / stat.gameViews) * 100
          );
        }

        previousFilled.push({
          date: dateStr,
          value: dailyBounceRate,
        });
      }

      const previousValidDays = previousFilled.filter((day) => day.value > 0);
      const previousPeriodAvg =
        previousValidDays.length > 0
          ? Math.round(
              previousValidDays.reduce((sum, day) => sum + day.value, 0) /
                previousValidDays.length
            )
          : 0;

      const growthPercentage = calculateGrowthPercentage(
        currentPeriodAvg,
        previousPeriodAvg
      );

      return {
        chartData: filled,
        calculatedTotal: currentPeriodAvg,
        calculatedChange: growthPercentage,
      };
    }

    if (type?.startsWith("coupon")) {
      const filled = [];
      let currentPeriodTotal = 0;

      // Fill data for current period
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

        let dailyValue = 0;

        stats.coupons?.forEach((coupon) => {
          switch (type) {
            case "couponGenerated":
              const createdDate = new Date(coupon.createdAt)
                .toISOString()
                .split("T")[0];
              if (createdDate === dateStr) {
                dailyValue++;
              }
              break;

            case "couponUsed":
              if (coupon.isUsed && coupon.usedAt) {
                const usedDate = new Date(coupon.usedAt)
                  .toISOString()
                  .split("T")[0];
                if (usedDate === dateStr) {
                  dailyValue++;
                }
              }
              break;
          }
        });

        filled.push({
          date: dateStr,
          value: dailyValue,
        });

        currentPeriodTotal += dailyValue;
      }

      // Calculate previous period total
      let previousPeriodTotal = 0;

      for (let i = periodDays * 2 - 1; i >= periodDays; i--) {
        const date = new Date(todayInTimezone);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split("T")[0];

        stats.coupons?.forEach((coupon) => {
          switch (type) {
            case "couponGenerated":
              const createdDate = new Date(coupon.createdAt)
                .toISOString()
                .split("T")[0];
              if (createdDate === dateStr) {
                previousPeriodTotal++;
              }
              break;

            case "couponUsed":
              if (coupon.isUsed && coupon.usedAt) {
                const usedDate = new Date(coupon.usedAt)
                  .toISOString()
                  .split("T")[0];
                if (usedDate === dateStr) {
                  previousPeriodTotal++;
                }
              }
              break;
          }
        });
      }

      const growthPercentage = calculateGrowthPercentage(
        currentPeriodTotal,
        previousPeriodTotal
      );

      return {
        chartData: filled,
        calculatedTotal: currentPeriodTotal,
        calculatedChange: growthPercentage,
      };
    }

    // For non-coupon, non-bounce rate types, return original values
    return {
      chartData: trend ? fillMissingDays(trend, periodDays) : [],
      calculatedTotal: value,
      calculatedChange: change,
    };
  }, [type, stats, periodDays, timezone, value, change, trend]);

  // Use calculated values for coupon types and bounce rate, provided values for others
  const displayValue =
    type?.startsWith("coupon") ||
    type === "bounceRate" ||
    type === "avgTimeSpent"
      ? calculatedTotal
      : value;

  const displayChange =
    type?.startsWith("coupon") ||
    type === "bounceRate" ||
    type === "avgTimeSpent"
      ? calculatedChange
      : change;

  const changeFormatted = formatChange(displayChange, type);

  let adjustedChange;

  if (displayChange === undefined || displayChange === null) {
    adjustedChange = 0;
  } else if (type === "bounceRate") {
    // Bounce rate: lower is better, so invert the change
    adjustedChange = -displayChange;
  } else if (type === "avgTimeSpent" || type?.startsWith("coupon")) {
    // Time spent and coupons: higher is better, keep as-is
    adjustedChange = displayChange;
  } else {
    // Default: keep as-is
    adjustedChange = displayChange;
  }

  const getChangeColor = (changeValue) => {
    if (type === "bounceRate") {
      if (changeValue > 0) return "text-red-500 bg-red-400/15";
      if (changeValue < 0)
        return "text-[var(--dashboard-positive-text)] bg-[var(--dashboard-positive-background)]";
      return "text-gray-500 bg-gray-400/15";
    }

    if (type === "avgTimeSpent") {
      if (changeValue > 0)
        return "text-[var(--dashboard-positive-text)] bg-[var(--dashboard-positive-background)]";
      if (changeValue < 0) return "text-red-500 bg-red-400/15";
    }

    // Default for coupons and others
    if (changeValue > 0)
      return "text-[var(--dashboard-positive-text)] bg-[var(--dashboard-positive-background)]";
    if (changeValue < 0) return "text-red-500 bg-red-400/15";
    return "text-gray-500 bg-gray-400/15";
  };

  const getLineColor = (changeValue) => {
    if (changeValue > 0) return "#22c55e";
    if (changeValue < 0) return "#ef4444";
    return "#6b7280";
  };

  const formatValue = (val) => {
    // If this is a bounce rate, show it as percentage
    if (type === "avgTimeSpent") {
      return formatTimeMMSS(val);
    }

    if (type === "bounceRate") {
      return `${val}%`;
    }

    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `${(val / 1000).toFixed(1)}k`;
    return val?.toString();
  };

  const formatTimeMMSS = (seconds) => {
    if (!seconds || seconds === 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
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

  // Fill in missing days with zero values and sort chronologically (for regular trend data)
  const fillMissingDays = (data, periodDays = 7) => {
    if (!data || data.length === 0) return [];

    const todayInTimezone = getTodaysDateStringInTimezone(timezone);
    const filledData = [];

    // Generate all days in the period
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

      // Find existing data for this date
      const existingData = data.find((item) => {
        const itemDate = new Date(item.date).toISOString().split("T")[0];
        return itemDate === dateStr;
      });

      filledData.push({
        date: dateStr,
        value: existingData ? existingData.value : 0,
      });
    }

    return filledData;
  };

  // Use chart data from calculations
  const sortedTrend = chartData;

  if (isLoading) {
    return (
      <div className="bg-[var(--components-main-bg)] rounded-xl px-6 py-7 max-[420px]:p-4 border border-gray-800 animate-pulse mainStatCard">
        <div className="flex justify-between items-center">
          <h3 className="text-[var(--color-dashboard-component)] text-sm font-medium mb-6">
            {title}
          </h3>
          <div className="h-4.5 w-13 bg-[var(--components-loading-bg)] rounded mb-6" />
        </div>
        <div className="h-7 w-16 bg-[var(--components-loading-bg)] rounded mb-4" />
        <div className="h-3.5 w-20 bg-[var(--components-loading-bg)] rounded mb-8" />
        <div className="h-11 bg-[var(--components-loading-bg)] rounded" />
      </div>
    );
  }

  return (
    <div
      className="bg-[var(--components-main-bg)] rounded-xl p-6 max-[420px]:p-4 border border-gray-800 hover:border-gray-700 transition-all select-none"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Header with title and change badge */}
      <div className="flex justify-between items-center mb-3">
        <div>
          <div className="relative group">
            <div className="flex items-center gap-1">
              <h3 className="text-[var(--contrast-color)] text-sm font-medium">
                {title}
              </h3>

              {type === "couponGenerated" && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-[var(--secondary-text)] hover:text-[var(--text-primary)] transition-colors"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              )}
              {type === "couponGenerated" && (
                <div className="absolute left-10 top-6 scale-0 transition-all text-center rounded bg-[var(--modal-bg)] p-2 text-xs text-[var(--text-primary)] border border-[var(--primary-border-color)] group-hover:scale-100 w-50">
                  Number of coupons generated
                </div>
              )}

              {type === "avgTimeSpent" && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-[var(--secondary-text)] hover:text-[var(--text-primary)] transition-colors"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              )}
              {type === "avgTimeSpent" && (
                <div className="absolute left-5 top-6 scale-0 transition-all text-center rounded bg-[var(--modal-bg)] p-2 text-xs text-[var(--text-primary)] border border-[var(--primary-border-color)] group-hover:scale-100 w-50">
                  Average time from opening the game to receiving a coupon or
                  closing (min)
                </div>
              )}

              {type === "bounceRate" && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-[var(--secondary-text)] hover:text-[var(--text-primary)] transition-colors"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              )}
            </div>
            {type === "bounceRate" && (
              <div className="absolute left-0 top-6 scale-0 transition-all text-center rounded bg-[var(--modal-bg)] p-2 text-xs text-[var(--text-primary)] border border-[var(--primary-border-color)] group-hover:scale-100 w-48">
                Users who viewed the game without any interaction (%)
              </div>
            )}
          </div>
        </div>
        {displayChange !== undefined && displayChange !== null && (
          <span
            className={`text-xs font-medium px-2 py-1 pb-0.5 rounded-md ${getChangeColor(
              adjustedChange
            )}`}
          >
            {changeFormatted}
          </span>
        )}
      </div>

      {/* Value */}
      <div className="mb-2">
        <p className="text-[28px] font-bold text-[var(--contrast-color)]">
          {formatValue(displayValue)}
        </p>
        <p className="text-sm text-[var(--components-main-color)]">
          Last {period || "7 days"}
        </p>
      </div>

      {/* Chart */}
      <div className="mt-6 h-16 relative">
        <ResponsiveContainer width="100%" height={64}>
          <AreaChart data={sortedTrend}>
            <defs>
              <linearGradient
                id={`gradient-${title.replace(/\s+/g, "")}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={getLineColor(displayChange)}
                  stopOpacity={0.4}
                />
                <stop
                  offset="50%"
                  stopColor={getLineColor(displayChange)}
                  stopOpacity={0.2}
                />
                <stop
                  offset="100%"
                  stopColor={getLineColor(displayChange)}
                  stopOpacity={0.05}
                />
              </linearGradient>
            </defs>
            <Area
              type="linear"
              dataKey="value"
              stroke={getLineColor(displayChange)}
              strokeWidth={2}
              fill={`url(#gradient-${title.replace(/\s+/g, "")})`}
              dot={false}
              activeDot={{
                r: 4,
                stroke: getLineColor(displayChange),
                strokeWidth: 2,
                fill:
                  getComputedStyle(document.documentElement).getPropertyValue(
                    "--primary-bg"
                  ) || "#ffffff",
                style: { outline: "none" },
              }}
              style={{ outline: "none" }}
            />
            <Tooltip
              content={({ payload, label }) => {
                if (!payload?.[0]) return null;
                return (
                  <div className="bg-[var(--primary-bg)] backdrop-blur-sm border border-gray-600 rounded-lg shadow-xl min-w-[140px]">
                    <div className="bg-[var(--statCard-tooltip)] w-full px-4 pt-2 pb-1 border-b-[1px] border-gray-600 rounded-tl-[8px] rounded-tr-[8px] rounded-br-0 rounded-bl-0">
                      <p className="text-sm text-[var(--color-dashboard-component)] font-medium">
                        {formatDate(payload[0].payload.date)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 px-4">
                      <div
                        className="w-2 h-2 rounded-full flex-shrink-0 px-4"
                        style={{
                          backgroundColor: getLineColor(displayChange),
                        }}
                      />
                      <span className="text-[var(--contrast-color)] font-bold text-sm mt-2 mb-2">
                        {type === "bounceRate"
                          ? `${payload[0].value}%`
                          : type === "avgTimeSpent"
                          ? formatTimeMMSS(payload[0].value)
                          : payload[0].value}
                      </span>
                    </div>
                  </div>
                );
              }}
              cursor={{
                stroke: getLineColor(displayChange),
                strokeWidth: 1,
                strokeOpacity: 0.5,
                strokeDasharray: "4 4",
              }}
              wrapperStyle={{ outline: "none", border: "none" }}
              itemStyle={{ outline: "none" }}
              labelStyle={{ outline: "none" }}
              contentStyle={{ outline: "none", border: "none" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
