"use client";

import { useState, useMemo } from "react";
import { Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";

export default function StatCard({
  title,
  value,
  change,
  trend,
  period,
  isLoading,
  type, // New prop to determine if it's a coupon type
  stats, // Raw stats data for coupon processing
}) {
  const [isHovering, setIsHovering] = useState(false);

  const getChangeColor = (changeValue) => {
    if (changeValue > 0) return "text-green-400 bg-green-400/10";
    if (changeValue < 0) return "text-red-400 bg-red-400/10";
    return "text-gray-400 bg-gray-400/10";
  };

  const getLineColor = (changeValue) => {
    if (changeValue > 0) return "#22c55e";
    if (changeValue < 0) return "#ef4444";
    return "#6b7280";
  };

  const formatChange = (changeValue) => {
    if (changeValue === undefined || changeValue === null) return null;
    let prefix = changeValue > 0 ? "+" : "";

    if (!type?.startsWith("coupon")) {
      prefix = prefix === "+" ? "-" : "+";
    }

    return `${prefix}${Math.round(changeValue)}%`;
  };

  const formatValue = (val) => {
    // If this is a bounce rate, show it as percentage
    if (type === "bounceRate") {
      return `${val}%`;
    }

    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `${(val / 1000).toFixed(1)}k`;
    return val?.toString();
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  };

  // Determine period days for coupon processing
  const periodDays =
    period === "7 days"
      ? 7
      : period === "30 days"
      ? 30
      : period === "365 days"
      ? 365
      : 7;

  // Process coupon data if it's a coupon type
  const couponTrendData = useMemo(() => {
    if (
      (!type?.startsWith("coupon") && type !== "bounceRate") ||
      (type !== "bounceRate" && !stats?.coupons?.length) ||
      (type === "bounceRate" && !stats?.dailyStats?.length)
    )
      return null;

    const today = new Date();
    const filled = [];

    // Fill data for each day in the period
    for (let i = periodDays - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      let dailyValue = 0;

      if (type === "bounceRate") {
        // Handle bounce rate separately - don't iterate through coupons
        const dayStats = stats.dailyStats?.find(
          (stat) => new Date(stat.date).toISOString().split("T")[0] === dateStr
        );
        if (dayStats?.gameViews > 0) {
          dailyValue = Math.round(
            (dayStats.noInteraction / dayStats.gameViews) * 100
          );
        } else {
          dailyValue = 0;
        }
      } else {
        // Process coupon data only for coupon types
        stats.coupons?.forEach((coupon) => {
          switch (type) {
            case "couponGenerated":
              const createdAt = new Date(coupon.createdAt);
              if (createdAt.toISOString().split("T")[0] === dateStr) {
                dailyValue++;
              }
              break;

            case "couponUsed":
              if (coupon.usedAt) {
                const usedAt = new Date(coupon.usedAt);
                if (usedAt.toISOString().split("T")[0] === dateStr) {
                  dailyValue++;
                }
              }
              break;
          }
        });
      }

      filled.push({
        date: date.toISOString(),
        value: dailyValue,
      });
    }

    return filled;
  }, [type, stats?.coupons, stats?.dailyStats, periodDays]);

  // Fill in missing days with zero values and sort chronologically (for regular trend data)
  const fillMissingDays = (data, periodDays = 7) => {
    if (!data || data.length === 0) return [];

    const today = new Date();
    const filledData = [];

    // Generate all days in the period
    for (let i = periodDays - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      // Find existing data for this date
      const existingData = data.find((item) => {
        const itemDate = new Date(item.date).toISOString().split("T")[0];
        return itemDate === dateStr;
      });

      filledData.push({
        date: date.toISOString(),
        value: existingData ? existingData.value : 0,
      });
    }

    return filledData;
  };

  // Use coupon trend data if it's a coupon type, otherwise use regular trend
  const sortedTrend =
    type?.startsWith("coupon") || type === "bounceRate"
      ? couponTrendData
      : fillMissingDays(trend, periodDays);

  if (isLoading) {
    return (
      <div className="bg-gray-900/50 rounded-xl px-6 py-7 border border-gray-800 animate-pulse">
        <div className="flex justify-between items-center">
          <h3 className="text-gray-300 text-sm font-medium mb-6">{title}</h3>
          <div className="h-4.5 w-13 bg-gray-700 rounded mb-6" />
        </div>
        <div className="h-7 w-16 bg-gray-700 rounded mb-4" />
        <div className="h-3.5 w-20 bg-gray-700 rounded mb-8" />
        <div className="h-11 bg-gray-700 rounded" />
      </div>
    );
  }

  return (
    <div
      className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 hover:border-gray-700 transition-all select-none"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Header with title and change badge */}
      <div className="flex justify-between items-center mb-3">
        <div>
          <div className="relative group">
            <div className="flex items-center gap-1">
              <h3 className="text-gray-300 text-sm font-medium">{title}</h3>

              {!type?.startsWith("coupon") && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))] transition-colors"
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
            <div className="absolute left-0 top-6 scale-0 transition-all text-center rounded bg-[var(--dropdown-bg)] p-2 text-xs text-[rgb(var(--text-primary))] border border-[var(--primary-border-color)] group-hover:scale-100 w-48">
              Users who viewed the game without any interaction (%)
            </div>
          </div>
        </div>
        {change !== undefined && change !== null && (
          <span
            className={`text-xs font-medium px-2 py-1 pb-0.5 rounded-md ${getChangeColor(
              change
            )}`}
          >
            {formatChange(change)}
          </span>
        )}
      </div>

      {/* Value */}
      <div className="mb-2">
        <p className="text-[28px] font-bold text-white">{formatValue(value)}</p>
        <p className="text-sm text-gray-400">Last {period || "7 days"}</p>
      </div>

      {/* Chart */}
      {sortedTrend && sortedTrend.length > 0 && (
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
                    stopColor={getLineColor(change)}
                    stopOpacity={0.4}
                  />
                  <stop
                    offset="50%"
                    stopColor={getLineColor(change)}
                    stopOpacity={0.2}
                  />
                  <stop
                    offset="100%"
                    stopColor={getLineColor(change)}
                    stopOpacity={0.05}
                  />
                </linearGradient>
              </defs>
              <Area
                type="linear"
                dataKey="value"
                stroke={getLineColor(change)}
                strokeWidth={2}
                fill={`url(#gradient-${title.replace(/\s+/g, "")})`}
                dot={false}
                activeDot={{
                  r: 4,
                  stroke: getLineColor(change),
                  strokeWidth: 2,
                  fill: "#1f2937",
                  style: { outline: "none" },
                }}
                style={{ outline: "none" }}
              />
              <Tooltip
                content={({ payload, label }) => {
                  if (!payload?.[0]) return null;
                  return (
                    <div className="bg-[#05070A] backdrop-blur-sm border border-gray-600 rounded-lg shadow-xl min-w-[140px]">
                      <div className="bg-[#0B0E14] w-full px-4 pt-2 pb-1 border-b-[1px] border-gray-600 rounded-tl-[10px] rounded-tr-[10px] rounded-br-0 rounded-bl-0">
                        <p className="text-sm text-gray-300 font-medium">
                          {formatDate(payload[0].payload.date)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 px-4">
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0 px-4"
                          style={{ backgroundColor: getLineColor(change) }}
                        />
                        <span className="text-white font-bold text-sm mt-2 mb-2">
                          {type?.startsWith("coupon")
                            ? payload[0].value
                            : `${payload[0].value}%`}
                        </span>
                      </div>
                    </div>
                  );
                }}
                cursor={{
                  stroke: getLineColor(change),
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
      )}
    </div>
  );
}
