import mongoose from "mongoose";

const FoodRequestSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NgoFoodListing",
      required: true,
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    requestedQuantity: {
      type: Number,
      required: true,
    },

    note: {
      type: String,
      default: "",
    },

    urgent: {
      type: Boolean,
      default: false,
    },

    canSelfPickup: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,

      enum: [
        "pending",
        "accepted",
        "rejected",
        "volunteer_assigned",
        "out_for_delivery",
        "delivered",
        "issue_reported",
        "cancelled",
      ],

      default: "pending",
    },

    volunteer: {
      name: String,

      phone: String,

      estimatedMinutes: Number,

      assignedAt: Date,
    },

    delivery: {
      confirmedAt: Date,

      partial: Boolean,

      issue: String,

      ratingRestaurant: Number,

      ratingVolunteer: Number,
    },
  },
  {
    timestamps: true,
  }
);

// ======================================================
// CLEAN JSON RESPONSE
// ======================================================

FoodRequestSchema.set("toJSON", {
  transform: (_doc, ret) => {

    delete ret.__v;

    return ret;
  },
});

const FoodRequest = mongoose.model(
  "FoodRequest",
  FoodRequestSchema
);

export default FoodRequest;