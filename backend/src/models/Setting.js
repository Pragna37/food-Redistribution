import mongoose from "mongoose";

const SettingSchema = new mongoose.Schema({
  key: { type: String, unique: true, required: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true },
  description: String
}, { timestamps: true });

SettingSchema.statics.getDonorRadiusKm = async function getDonorRadiusKm() {
  const setting = await this.findOne({ key: "donorMapRadiusKm" });
  return Number(setting?.value || 25);
};

export default mongoose.model("Setting", SettingSchema);
