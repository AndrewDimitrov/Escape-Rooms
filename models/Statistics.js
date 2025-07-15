import mongoose from "mongoose";

const dailyStatSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
  },
  views: {
    type: Number,
    default: 0,
  },
  completions: {
    type: Number,
    default: 0,
  },
  couponsIssued: {
    type: Number,
    default: 0,
  },
  couponsUsed: {
    type: Number,
    default: 0,
  },
  totalTimeSpent: {
    type: Number,
    default: 0,
  },
  bounceRate: {
    type: Number,
    default: 0,
  },
});

const statisticsSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    totalViews: {
      type: Number,
      default: 0,
    },
    totalCompletions: {
      type: Number,
      default: 0,
    },
    totalCouponsIssued: {
      type: Number,
      default: 0,
    },
    totalCouponsUsed: {
      type: Number,
      default: 0,
    },
    averageTimeSpent: {
      type: Number,
      default: 0,
    },
    conversionRate: {
      type: Number,
      default: 0,
    },
    dailyStats: [dailyStatSchema],
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Statistics ||
  mongoose.model("Statistics", statisticsSchema);
