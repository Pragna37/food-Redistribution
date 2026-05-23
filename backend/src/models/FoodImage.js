import mongoose from "mongoose";

const FoodImageSchema = new mongoose.Schema({
  uuid: { type: String, unique: true, required: true },
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  foodName: String,
  url: { type: String, required: true },
  publicId: { type: String, required: true },
  donationId: { type: mongoose.Schema.Types.ObjectId, ref: "Donation", default: null }
}, { timestamps: true });

export default mongoose.model("FoodImage", FoodImageSchema);
