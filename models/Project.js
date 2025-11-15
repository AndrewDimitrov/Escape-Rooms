import mongoose from "mongoose";

const inviteTokenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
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
      excludedReferrers: {
        type: [String],
        default: [],
      },
      excludedReferrersMode: {
        type: String,
        enum: ["exclude", "include"],
        default: "exclude",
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
      couponExpiryDays: {
        type: Number,
        default: 7,
        min: 1,
      },
      couponCode: {
        type: String,
        default: "",
        trim: true,
        uppercase: true,
      },
      timezone: {
        type: String,
        required: true,
        default: "UTC",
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
