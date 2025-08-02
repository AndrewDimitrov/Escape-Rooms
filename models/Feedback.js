import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
  userName: {
    type: String,
    required: true,
  },
  userEmail: {
    type: String,
    required: true,
  },
  feedbackType: {
    type: String,
    enum: ["bug", "feature", "other"],
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  submitted: {
    type: Date,
    default: Date.now, // ← Use 'default', not 'value'
  },
});

export default mongoose.models.Feedback ||
  mongoose.model("Feedback", feedbackSchema);
