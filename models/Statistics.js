import mongoose from "mongoose";

const locationStatSchema = new mongoose.Schema(
  {
    country: {
      type: String,
      required: true,
    },
    region: {
      type: String,
    },
    city: {
      type: String,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    coupon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project.coupons",
      required: true,
    },
  },
  {
    _id: false,
  }
);

const dailyStatSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      index: true,
    },
    pageViews: {
      type: Number,
      default: 0,
    },
    gameViews: {
      type: Number,
      default: 0,
    },
    gameCompletions: {
      type: Number,
      default: 0,
    },
    totalTimeSpent: {
      type: Number, // in seconds
      default: 0,
    },
    dailyAdditionalTimeSpent: {
      type: Number, // percentage (0–100)
      default: 0,
    },
    noInteraction: {
      type: Number,
      default: 0,
    },
    // Track daily location stats
    locations: {
      generated: [locationStatSchema],
      used: [locationStatSchema],
    },
  },
  { _id: false }
);

const statisticsSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    totalPageViews: {
      type: Number,
      default: 0,
    },
    totalGameViews: {
      type: Number,
      default: 0,
    },
    totalGameCompletions: {
      type: Number,
      default: 0,
    },
    additionalTimeSpent: {
      type: Number,
      default: 0,
    },
    noInteraction: {
      type: Number,
      default: 0,
    },
    // Track all-time locations
    couponLocations: {
      generated: [locationStatSchema],
      used: [locationStatSchema],
    },
    dailyStats: {
      type: [dailyStatSchema],
      default: [],
    },
    lastDailyUpdate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
statisticsSchema.index({ projectId: 1, "dailyStats.date": 1 });
statisticsSchema.index({ lastDailyUpdate: 1 });

// Helper method to add coupon location
statisticsSchema.methods.addCouponLocation = async function (
  type,
  couponId,
  location
) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Add to all-time locations
  if (!this.couponLocations[type]) {
    this.couponLocations[type] = [];
  }
  this.couponLocations[type].push({
    ...location,
    coupon: couponId,
    timestamp: now,
  });

  // Add to daily stats
  let dailyStat = this.dailyStats.find(
    (stat) => stat.date.getTime() === today.getTime()
  );

  if (!dailyStat) {
    dailyStat = {
      date: today,
      pageViews: 0,
      gameViews: 0,
      gameCompletions: 0,
      totalTimeSpent: 0,
      dailyAdditionalTimeSpent: 0,
      noInteraction: 0,
      locations: { generated: [], used: [] },
    };
    this.dailyStats.unshift(dailyStat);
  }

  // Update daily location stats
  dailyStat.locations[type].push({
    ...location,
    coupon: couponId,
    timestamp: now,
  });

  await this.save();
};

// Automatically create/update daily stats
statisticsSchema.pre("save", async function (next) {
  const now = new Date();
  const lastUpdate = this.lastDailyUpdate;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // If last update was on a different day, create new daily stat
  if (
    !lastUpdate ||
    lastUpdate.getDate() !== today.getDate() ||
    lastUpdate.getMonth() !== today.getMonth() ||
    lastUpdate.getFullYear() !== today.getFullYear()
  ) {
    // Create new daily stat
    const newDailyStat = {
      date: today,
      pageViews: 0,
      gameViews: 0,
      gameCompletions: 0,
      totalTimeSpent: 0,
      dailyAdditionalTimeSpent: 0,
      noInteraction: 0,
      locations: { generated: [], used: [] },
    };

    // Add to beginning of array to keep most recent first
    this.dailyStats.unshift(newDailyStat);

    // Keep only last 365 days of daily stats
    if (this.dailyStats.length > 365) {
      this.dailyStats = this.dailyStats.slice(0, 365);
    }

    this.lastDailyUpdate = now;
  }

  next();
});

// Helper methods for aggregating stats
statisticsSchema.methods.getStatsForPeriod = function (startDate, endDate) {
  const stats = this.dailyStats.filter(
    (stat) => stat.date >= startDate && stat.date <= endDate
  );

  return {
    pageViews: stats.reduce((sum, stat) => sum + stat.pageViews, 0),
    gameViews: stats.reduce((sum, stat) => sum + stat.gameViews, 0),
    gameCompletions: stats.reduce((sum, stat) => sum + stat.gameCompletions, 0),
    totalTimeSpent: stats.reduce((sum, stat) => sum + stat.totalTimeSpent, 0),
    averageAdditionalTimeSpent: stats.length
      ? stats.reduce((sum, stat) => sum + stat.dailyAdditionalTimeSpent, 0) /
        stats.length
      : 0,
    noInteraction: stats.reduce((sum, stat) => sum + stat.noInteraction, 0),
    locations: {
      generated: stats.flatMap((stat) => stat.locations.generated),
      used: stats.flatMap((stat) => stat.locations.used),
    },
  };
};

// Static method to get location stats
statisticsSchema.statics.getLocationStats = async function (
  projectId,
  type = "all",
  timeframe = "all"
) {
  const stats = await this.findOne({ projectId }).populate({
    path: "couponLocations.generated.coupon couponLocations.used.coupon",
    model: "Project",
    select: "coupons.$",
  });

  if (!stats) return null;

  const now = new Date();
  const timeframes = {
    day: new Date(now - 24 * 60 * 60 * 1000),
    week: new Date(now - 7 * 24 * 60 * 60 * 1000),
    month: new Date(now - 30 * 24 * 60 * 60 * 1000),
    year: new Date(now - 365 * 24 * 60 * 60 * 1000),
    all: new Date(0),
  };

  const startDate = timeframes[timeframe] || timeframes.all;

  if (timeframe === "all") {
    if (type === "all") {
      return stats.couponLocations;
    }
    return stats.couponLocations[type];
  }

  // Get aggregated stats for the period
  return stats.getStatsForPeriod(startDate, now).locations[type];
};

export default mongoose.models.Statistics ||
  mongoose.model("Statistics", statisticsSchema);
