export const calculateChange = (current, previous) => {
  if (!previous) return 0;
  return Math.round(((current - previous) / previous) * 100);
};

export const calculateTrend = (dailyStats, metric, days) => {
  if (!dailyStats || dailyStats.length === 0) return [];

  const now = new Date();
  const cutoffDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  return dailyStats
    .filter((stat) => new Date(stat.date) >= cutoffDate)
    .map((stat) => ({
      date: new Date(stat.date),
      value: stat[metric] || 0,
    }))
    .sort((a, b) => a.date - b.date);
};
