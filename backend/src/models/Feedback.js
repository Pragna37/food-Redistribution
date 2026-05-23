import mongoose from "mongoose";

const FeedbackSchema = new mongoose.Schema({
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  donationId: { type: mongoose.Schema.Types.ObjectId, ref: "Donation", required: true },
  ngoId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  message: { type: String, maxlength: 500 }
}, { timestamps: true });

FeedbackSchema.index({ donorId: 1, donationId: 1 }, { unique: true });
export default mongoose.model("Feedback", FeedbackSchema);
