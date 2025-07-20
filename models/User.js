import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: {
      type: String,
      required: true,
      unique: true,
    },
    image: String,
    hasAccess: {
      type: Boolean,
      default: false,
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    accessibleProjects: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Method to add a project to user's accessible projects
userSchema.methods.addAccessibleProject = async function (projectId) {
  if (!this.accessibleProjects.includes(projectId)) {
    this.accessibleProjects.push(projectId);
    await this.save();
  }
  return this;
};

export default mongoose.models.User || mongoose.model("User", userSchema);
