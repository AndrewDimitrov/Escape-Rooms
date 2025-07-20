import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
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
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const inviteTokenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    unique: true,
  },
  inviterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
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
  usedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
});

const projectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true, // 🔑 this is the project creator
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
      discountPercentage: {
        type: Number,
        default: 15,
        min: 1,
        max: 100,
      },
      couponExpiryDays: {
        type: Number,
        default: 7,
        min: 1,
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
    inviteTokens: [inviteTokenSchema],
    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        role: {
          type: String,
          enum: ["owner", "member"],
          required: true,
        },
        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Pre-save middleware to ensure owner is in members
projectSchema.pre("save", function (next) {
  // Check if owner exists in members
  const hasOwner = this.members.some(
    (member) =>
      member.user.toString() === this.user.toString() && member.role === "owner"
  );

  // Add owner if not present
  if (!hasOwner) {
    this.members.push({
      user: this.user,
      role: "owner",
      addedAt: new Date(),
    });
  }

  next();
});

// Instance method to check if a user is the owner
projectSchema.methods.isOwner = function (userId) {
  return this.members.some(
    (member) =>
      member.user.toString() === userId.toString() && member.role === "owner"
  );
};

// Instance method to check if a user is a member
projectSchema.methods.isMember = function (userId) {
  return this.members.some(
    (member) => member.user.toString() === userId.toString()
  );
};

// Instance method to get active coupons
projectSchema.methods.getActiveCoupons = function () {
  const now = new Date();
  return this.coupons.filter(
    (coupon) => !coupon.isUsed && coupon.expiresAt > now
  );
};

// Instance method to generate and add a new coupon
projectSchema.methods.generateCoupon = async function () {
  const { createCoupon } = await import("@/lib/couponGenerator");

  // Get project settings for coupon generation
  const discountPercentage = this.settings.discountPercentage || 20;
  const expiresInDays = this.settings.couponExpiryDays || 7;

  // Create and add the new coupon
  const newCoupon = createCoupon(discountPercentage, expiresInDays);
  this.coupons.push(newCoupon);

  // Save the project
  await this.save();

  return newCoupon;
};

// Instance method to get active invite tokens
projectSchema.methods.getActiveInviteTokens = function () {
  const now = new Date();
  return this.inviteTokens.filter(
    (invite) => !invite.isUsed && invite.expiresAt > now
  );
};

// Instance method to validate and use an invite token
projectSchema.methods.useInviteToken = async function (token, userId) {
  const now = new Date();
  const invite = this.inviteTokens.find(
    (invite) =>
      invite.token === token && !invite.isUsed && invite.expiresAt > now
  );

  if (!invite) {
    return false;
  }

  // Check if user is already a member
  const isMember = this.members.some(
    (member) => member.user.toString() === userId.toString()
  );

  if (isMember) {
    return false;
  }

  // Add user as a member
  this.members.push({
    user: userId,
    role: "member",
    addedAt: now,
  });

  // Mark token as used
  invite.isUsed = true;
  invite.usedAt = now;
  invite.usedBy = userId;

  // Save changes
  const saved = await this.save();
  console.log("Project saved after using invite token:", {
    projectId: this._id,
    membersCount: saved.members.length,
    inviteTokenUsed: token,
    usedBy: userId,
  });

  return true;
};

export default mongoose.models.Project ||
  mongoose.model("Project", projectSchema);
