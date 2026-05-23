import FoodListing from "../models/NgoFoodListing.js";
import Donation from "../models/Donation.js";
import DonorProfile from "../models/DonorProfile.js";

import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";

// ======================================================
// GET ALL AVAILABLE FOOD LISTINGS
// ======================================================

export const allFoodListings =
  asyncHandler(async (_req, res) => {

    const now = new Date();

    // ==================================================
    // AUTO EXPIRE OLD LISTINGS
    // ==================================================

    await FoodListing.updateMany(
      {
        status: "available",
        expiresAt: { $lt: now },
      },
      {
        $set: {
          status: "expired",
        },
      }
    );

    // ==================================================
    // FETCH LISTINGS
    // ==================================================

    const listings = await FoodListing.find({
  status: {
    $in: ["available"]
  }
}).sort({
        createdAt: -1,
      });

    // ==================================================
    // ATTACH DONOR DETAILS
    // ==================================================

    const enrichedListings =
      await Promise.all(

        listings.map(async (listing) => {

          const donation =
            await Donation.findById(
              listing.donationId
            );

          if (!donation) {
            return listing;
          }

          const donorProfile =
            await DonorProfile.findOne({
              donorId: donation.donorId,
            });

          return {
            ...listing.toObject(),

            foodName:
              donation.foodName,

            donorName:
              donation.donorName,

            donorPhone:
              donorProfile?.phoneNumber || "",

            donorEmail:
              donorProfile?.email || "",
          };
        })
      );

    res.status(200).json({
      success: true,
      count:
        enrichedListings.length,
      listings:
        enrichedListings,
    });
  });

// ======================================================
// GET SINGLE FOOD LISTING
// ======================================================

export const foodListingById =
  asyncHandler(async (req, res) => {

    const listing =
      await FoodListing.findById(
        req.params.id
      );

    if (!listing) {
      throw new ApiError(
        404,
        "Food listing not found"
      );
    }

    const donation =
      await Donation.findById(
        listing.donationId
      );

    const donorProfile =
      donation
        ? await DonorProfile.findOne({
            donorId:
              donation.donorId,
          })
        : null;

    res.status(200).json({
      success: true,

      listing: {
        ...listing.toObject(),

        foodName:
          donation?.foodName || "",

        donorName:
          donation?.donorName || "",

        donorPhone:
          donorProfile?.phoneNumber || "",

        donorEmail:
          donorProfile?.email || "",
      },
    });
  });