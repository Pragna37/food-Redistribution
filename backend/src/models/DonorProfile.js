import mongoose from "mongoose";

const DonorProfileSchema = new mongoose.Schema({
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, required: true },
  donorName: { type: String, required: true },
  email: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  gender: {
    type: String,
    enum: ["male", "female", "other", "prefer-not-to-say"],
  },
  age: {
    type: Number,
    min: 13,
    max: 120,
  },
  address: { type: String, default: "" },
  city: { type: String, default: "" },
  state: { type: String, default: "" },
  pincode: { type: String, default: "" },
  location: {
  type: {
    type: String,
    enum: ["Point"]
  },
  coordinates: {
    type: [Number]
  }
}
}, { timestamps: true });

DonorProfileSchema.index({ location: "2dsphere" });
export default mongoose.model("DonorProfile", DonorProfileSchema);
