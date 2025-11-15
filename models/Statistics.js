import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    uppercase: true,
  },
  discountType: {
    type: String,
    enum: ["fixed", "percentage"],
    default: "fixed",
  },
  discountValue: {
    type: Number,
    default: 10,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  isUsed: {
    type: Boolean,
    default: false,
  },
  usedAt: {
    type: Date,
    default: null,
  },
  locations: {
    country: {
      type: String,
      default: "Local",
    },
    region: {
      type: String,
    },
    city: {
      type: String,
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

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
    dailyAdditionalTimeSpent: {
      type: [Number],
      default: [],
    },
    noInteraction: {
      type: Number,
      default: 0,
    },
    coupons: [couponSchema],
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
      type: [Number],
      default: [],
    },
    noInteraction: {
      type: Number,
      default: 0,
    },
    coupons: [couponSchema],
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

couponSchema.virtual("id").get(function () {
  return this._id?.toString();
});

couponSchema.set("toJSON", { virtuals: true });
couponSchema.set("toObject", { virtuals: true });

// Instance method to generate and add a new coupon
statisticsSchema.methods.generateCoupon = async function (
  discountType = "fixed",
  discountValue = 10,
  expiryDays = 7,
  customCode = "",
  location = { country: "default" }
) {
  const code = customCode;

  const expiresAt = new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000);

  const newCoupon = {
    code, // This will be "GOONER" if customCode was provided
    discountType,
    discountValue,
    expiresAt,
    isUsed: false,
    usedAt: null,
    locations: location || { country: "default" },
    createdAt: new Date(),
  };

  this.coupons.push(newCoupon);
  await this.save();

  const savedCoupon = this.coupons[this.coupons.length - 1];
  return savedCoupon;
};

// Instance method to get active coupons
statisticsSchema.methods.getActiveCoupons = function () {
  const now = new Date();
  return this.coupons.filter(
    (coupon) => !coupon.isUsed && coupon.expiresAt > now
  );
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
      dailyAdditionalTimeSpent: [],
      noInteraction: 0,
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

export default mongoose.models.Statistics ||
  mongoose.model("Statistics", statisticsSchema);
