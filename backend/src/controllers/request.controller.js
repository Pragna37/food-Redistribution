import FoodRequest from "../models/NgoFoodRequest.js";
import FoodListing from "../models/NgoFoodListing.js";

import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import Donation from "../models/Donation.js";
// ======================================================
// CREATE FOOD REQUEST
// ======================================================

export const createRequest = asyncHandler(
  async (req, res) => {
    const {
      listingId,
      requestedQuantity,
      note,
      urgent,
      canSelfPickup,
    } = req.body;

    // ============================================
    // CHECK LISTING
    // ============================================

    const listing =
      await FoodListing.findById(
        listingId
      );

    if (!listing) {
      throw new ApiError(
        404,
        "Food listing not found"
      );
    }

    // ============================================
    // CREATE REQUEST
    // ============================================

    const request =
      await FoodRequest.create({
        listing: listing._id,

        receiver: req.user._id,

        requestedQuantity,

        note,

        urgent,

        canSelfPickup,

        status: "pending",
      });

          // ======================================================
    // REMOVE FOOD CARD FROM DASHBOARD
    // ======================================================

    listing.status = "reserved";

    await listing.save();

    res.status(201).json({
      success: true,
      request,
    });
  }
);

// ======================================================
// GET REQUEST BY ID
// ======================================================

export const getRequestById =
  asyncHandler(async (req, res) => {
    const request =
      await FoodRequest.findById(
        req.params.id
      )
        .populate("listing")
        .populate(
          "receiver",
          "orgName email"
        );

    if (!request) {
      throw new ApiError(
        404,
        "Request not found"
      );
    }

    res.status(200).json({
      success: true,
      request,
    });
  });

// ======================================================
// CANCEL REQUEST
// ======================================================

export const cancelRequest =
  asyncHandler(async (req, res) => {
    const request =
      await FoodRequest.findById(
        req.params.id
      );

    if (!request) {
      throw new ApiError(
        404,
        "Request not found"
      );
    }

    request.status = "cancelled";

    await request.save();

    res.status(200).json({
      success: true,
      request,
    });
  });

// ======================================================
// CONFIRM DELIVERY
// ======================================================

export const confirmDelivery =
  asyncHandler(async (req, res) => {

    const request =
      await FoodRequest.findById(req.params.id)
        .populate({
          path: "listing",
          model: "NgoFoodListing",
        });

    if (!request) {
      throw new ApiError(
        404,
        "Request not found"
      );
    }

    // ============================================
    // AVOID DUPLICATE CONFIRM
    // ============================================

    if (
      request.status === "delivered"
    ) {
      return res.status(200).json({
        success: true,
        request,
      });
    }

    // ============================================
    // UPDATE REQUEST
    // ============================================

    request.status = req.body.issue
      ? "issue_reported"
      : "delivered";

    request.delivery = {
      confirmedAt: new Date(),
      partial:
        req.body.partial || false,
      issue:
        req.body.issue || "",
      ratingRestaurant:
        req.body.ratingRestaurant,
      ratingVolunteer:
        req.body.ratingVolunteer,
    };

    await request.save();

    // ============================================
    // UPDATE NGO FOOD LISTING
    // ============================================

    await FoodListing.findByIdAndUpdate(
      request.listing._id,
      {
        status: "completed",
      }
    );

    // ============================================
    // DEBUG
    // ============================================

    console.log(
      "LISTING =>",
      request.listing
    );

    console.log(
      "DONATION ID =>",
      request.listing.donationId
    );

    // ============================================
    // UPDATE DONATION
    // ============================================

    if (request.listing.donationId) {

      const donation =
        await Donation.findById(
          request.listing.donationId
        );

      console.log(
        "DONATION =>",
        donation
      );

      if (donation) {

        donation.status = "delivered";

        donation.deliveredAt =
          new Date();

        await donation.save();

        console.log(
          "DONATION UPDATED SUCCESSFULLY"
        );
      }
    }

    // ============================================
    // RESPONSE
    // ============================================

    res.status(200).json({
      success: true,
      request,
    });
  });