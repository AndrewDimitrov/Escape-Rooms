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
    const prefix = changeValue > 0 ? "+" : "";
    return `${prefix}${Math.round(changeValue)}%`;
  };

  const formatValue = (val) => {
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
    if (!type?.startsWith("coupon") || !stats?.coupons?.length) return null;

    const today = new Date();
    const filled = [];

    // Fill data for each day in the period
    for (let i = periodDays - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      let dailyValue = 0;

      // Process all coupons to find matches for this day
      stats.coupons.forEach((coupon) => {
        switch (type) {
          case "couponGenerated":
            // Count generated coupons for this day
            const createdAt = new Date(coupon.createdAt);
            if (createdAt.toISOString().split("T")[0] === dateStr) {
              dailyValue++;
            }
            break;

          case "couponUsed":
            // Count used coupons for this day
            if (coupon.usedAt) {
              const usedAt = new Date(coupon.usedAt);
              if (usedAt.toISOString().split("T")[0] === dateStr) {
                dailyValue++;
              }
            }
            break;

          case "couponExpired":
            // Count expired coupons for this day (expired and not used)
            if (coupon.expiresAt && !coupon.isUsed) {
              const expireDate = new Date(coupon.expiresAt);
              if (
                expireDate.toISOString().split("T")[0] === dateStr &&
                expireDate <= today
              ) {
                dailyValue++;
              }
            }
            break;
        }
      });

      filled.push({
        date: date.toISOString(),
        value: dailyValue,
      });
    }

    return filled;
  }, [type, stats?.coupons, periodDays]);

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
  const sortedTrend = type?.startsWith("coupon")
    ? couponTrendData
    : fillMissingDays(trend, periodDays);

  if (isLoading) {
    return (
      <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 animate-pulse">
        <div className="h-4 w-24 bg-gray-700 rounded mb-6" />
        <div className="h-8 w-16 bg-gray-700 rounded mb-4" />
        <div className="h-4 w-20 bg-gray-700 rounded mb-4" />
        <div className="h-12 bg-gray-700 rounded" />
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
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-gray-300 text-sm font-medium">{title}</h3>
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
      <div className="mb-4">
        <p className="text-3xl font-bold text-white mb-2">
          {formatValue(value)}
        </p>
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
                          {payload[0].value}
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
