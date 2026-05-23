import mongoose from "mongoose";

const DonationSchema = new mongoose.Schema({
  donationType: { type: String, enum: ["marriage", "restaurant", "party", "personal", "birthday", "donation", "other"], required: true },
  otherDonationType: { type: String, default: "" },
  foodCategory: { type: String, enum: ["veg", "non-veg", "both"], required: true },
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  donorName: String,
  foodName: { type: String, required: true },
  description: { type: String, default: "" },
  quantity: { type: Number, required: true, min: 1 },
  servesPeople: { type: Number, required: true, min: 1 },
  itemCount: { type: Number, required: true, min: 1 },
  expiryTime: { type: Date, required: true },
  pickupLocation: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], required: true }
  },
  pickupAddress: { type: String, default: "" },
  images: [{
    uuid: String,
    url: String,
    publicId: String
  }],
  status: { type: String, enum: [
  "pending",
  "pending_ngo_acceptance",
  "matched",
  "picked",
  "delivered",
  "expired",
  "cancelled",
], default: "pending" },
  assignedNgo: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  default: null,
},
  deliveredAt: { type: Date, default: null },
  deletedAt: { type: Date, default: null }
}, { timestamps: true });

DonationSchema.index({ pickupLocation: "2dsphere" });
DonationSchema.index({ donorId: 1, status: 1 });
export default mongoose.model("Donation", DonationSchema);
