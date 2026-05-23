import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema(
  {
    // ======================================================
    // RECEIVER OF NOTIFICATION
    // ======================================================

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // ======================================================
    // RELATED ENTITIES
    // ======================================================

    donationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donation",
      default: null,
    },

    foodRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FoodRequest",
      default: null,
    },

    foodListingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FoodListing",
      default: null,
    },

    // ======================================================
    // NOTIFICATION TYPE
    // ======================================================

    type: {
      type: String,

      enum: [
        // DONOR
        "donation_created",
        "donation_accepted",
        "donation_rejected",
        "donation",

        // NGO / RECEIVER
        "new_food_nearby",
        "request_created",
        "request_accepted",
        "request_rejected",

        // DELIVERY
        "volunteer_assigned",
        "delivery_arriving",
        "delivery_delivered",
        "issue_reported",

        // ADMIN
        "ngo_approved",
        "ngo_rejected",
        "verification",

        // GENERAL
        "system",
        "info",
      ],

      default: "info",
    },

    // ======================================================
    // CONTENT
    // ======================================================

    title: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    // ======================================================
    // EXTRA DYNAMIC DATA
    // ======================================================

    meta: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // ======================================================
    // READ STATUS
    // ======================================================

    isRead: {
      type: Boolean,
      default: false,
    },

    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// ======================================================
// CLEAN JSON RESPONSE
// ======================================================

NotificationSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;

    return ret;
  },
});

// ======================================================
// PREVENT OVERWRITE MODEL ERROR
// ======================================================

const Notification =
  mongoose.models.Notification ||
  mongoose.model(
    "Notification",
    NotificationSchema
  );

export default Notification;
