import mongoose from "mongoose";

const NgoFoodListingSchema = new mongoose.Schema(
  {
    donationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donation",
    },

    restaurantName: {
      type: String,
      required: true,
    },

    foodName: {
        type: String,
        default: "",
      },

    foodType: {
      type: String,
      enum: ["Veg", "Non-Veg", "Mixed"],
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    quantityServes: {
      type: Number,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    distanceKm: {
      type: Number,
      default: 2.5,
    },

    pickupWindow: {
      type: String,
      default: "ASAP - 2 hours",
    },

    imageUrl: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: [
        "available",
        "reserved",
        "completed",
        "expired",
      ],
      default: "available",
    },
  },
  {
    timestamps: true,
  }
);

// ======================================================
// CLEAN JSON RESPONSE
// ======================================================

NgoFoodListingSchema.set("toJSON", {
  transform: (_doc, ret) => {

    delete ret.__v;

    return ret;
  },
});

// ======================================================
// MODEL
// ======================================================

const NgoFoodListing =
  mongoose.models.NgoFoodListing ||
  mongoose.model(
    "NgoFoodListing",
    NgoFoodListingSchema
  );

export default NgoFoodListing;