import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, "Coupon code is required"],
    unique: true,
    uppercase: true,
  },
  discountPercentage: {
    type: Number,
    required: [true, "Discount percentage is required"],
    min: 1,
    max: 100,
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
});

const projectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    websiteUrl: {
      type: String,
      required: true,
      trim: true,
    },
    settings: {
      timeSpentEnabled: {
        type: Boolean,
        default: false,
      },
      timeSpentSeconds: {
        type: Number,
        default: 300,
      },
      exitIntentEnabled: {
        type: Boolean,
        default: true,
      },
    },
    embedToken: {
      type: String,
      unique: true,
      required: true,
    },
    setupVerified: {
      type: Boolean,
      default: false,
    },
    teamMembersCompleted: {
      type: Boolean,
      default: false,
    },
    coupons: [couponSchema],
  },
  {
    timestamps: true,
  }
);

// Instance method to get active coupons
projectSchema.methods.getActiveCoupons = function () {
  const now = new Date();
  return this.coupons.filter(
    (coupon) => !coupon.isUsed && coupon.expiresAt > now
  );
};

export default mongoose.models.Project ||
  mongoose.model("Project", projectSchema);
