import NgoFoodListing from "../models/NgoFoodListing.js";
import FoodRequest from "../models/NgoFoodRequest.js";
import Notification from "../models/Notification.js";
import Donation from "../models/Donation.js";
import User from "../models/User.js";
import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";

// ======================================================
// PUSH NOTIFICATION
// ======================================================

const pushNotification = async (io, userId, payload) => {
  const notification = await Notification.create({
    user: userId,
    ...payload,
  });

  io.to(`user:${userId.toString()}`).emit(
    "notification",
    notification.toJSON()
  );

  return notification;
};

const pushAdminNotifications = async (io, payload) => {
  const admins = await User.find({ role: "admin" }).select("_id").lean();

  await Promise.all(
    admins.map((admin) => pushNotification(io, admin._id, payload))
  );
};

// ======================================================
// ACCEPT NEARBY DONATION
// ======================================================

export const acceptDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findOne({
    _id: req.params.id,
    deletedAt: null,
  });

  if (!donation) {
    throw new ApiError(404, "Donation not found");
  }

  if (donation.status !== "pending" || donation.assignedNgo) {
    throw new ApiError(400, "Donation has already been assigned");
  }

  if (!req.user.isVerified) {

  throw new ApiError(
    403,
    "Your NGO is not verified by admin yet"
  );
}

  donation.assignedNgo = req.user._id;
  donation.status = "matched";

  await donation.save();

  // populate assignedNgo so the response includes contact and capacity
  await donation.populate(
    "assignedNgo",
    "orgName name contactPerson phone phoneNumber address location latitude longitude capacity"
  );

  const io = req.app.get("io");
  const ngoName = req.user.orgName || req.user.name || "NGO";

  await pushNotification(io, donation.donorId, {
    donationId: donation._id,
    title: "Donation accepted",
    message: `${ngoName} accepted your donation "${donation.foodName}".`,
    type: "donation_accepted",
    meta: {
      donationId: donation._id.toString(),
      ngoId: req.user._id.toString(),
      ngoName,
    },
  });

  await pushAdminNotifications(io, {
    donationId: donation._id,
    title: "NGO accepted donation",
    message: `${ngoName} accepted "${donation.foodName}". Dashboard status is now matched.`,
    type: "donation_accepted",
    meta: {
      donationId: donation._id.toString(),
      ngoId: req.user._id.toString(),
      ngoName,
    },
  });

  res.status(200).json({
    success: true,
    message: "Donation accepted successfully",
    donation,
  });
});

// ======================================================
// CREATE FOOD REQUEST
// ======================================================
export const createFoodRequest = asyncHandler(
  async (req, res) => {

    if (!req.user.isVerified) {
      throw new ApiError(
        403,
        "Your NGO is pending admin approval"
      );
    }

    const {
      listingId,
      requestedQuantity,
      note,
      urgent,
      canSelfPickup,
    } = req.body;

    const listing =
      await NgoFoodListing.findById(
        listingId
      );

    if (!listing) {
      throw new ApiError(
        404,
        "Food listing not found"
      );
    }

    if (
      listing.status !==
      "available"
    ) {
      throw new ApiError(
        400,
        "Food listing is unavailable"
      );
    }

    const request =
      await FoodRequest.create({
        listing: listing._id,
        receiver: req.user._id,
        requestedQuantity,
        note: note || "",
        urgent: !!urgent,
        canSelfPickup:
          !!canSelfPickup,
        status: "pending",
      });

    const io =
      req.app.get("io");

    await pushNotification(
      io,
      req.user._id,
      {
        type: "request_created",
        title:
          "Food Request Created",
        message:
          "Your food request has been submitted successfully.",
        meta: {
          requestId:
            request._id.toString(),
        },
      }
    );

    request.status = "accepted";

    await request.save();

    if (listing.donationId) {

      await Donation.findByIdAndUpdate(
        listing.donationId,
        {
          status: "matched",
          assignedNgo:
            req.user._id,
        }
      );
    }

    listing.status = "reserved";

    await listing.save();

    await pushNotification(
      io,
      req.user._id,
      {
        type: "request_accepted",
        title:
          "Food Request Accepted",
        message:
          "Food request accepted successfully. Please collect and confirm delivery after receiving food.",
        meta: {
          requestId:
            request._id.toString(),
        },
      }
    );

    res.status(201).json({
      success: true,
      message:
        "Food request created successfully",
      request,
    });
  }
);

// ======================================================
// GET MY REQUESTS
// ======================================================

export const myRequests = asyncHandler(
  async (req, res) => {
    const requests = await FoodRequest.find({
      receiver: req.user._id,
    })
      .populate("listing")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  }
);

// ======================================================
// GET REQUEST BY ID
// ======================================================

export const requestById = asyncHandler(
  async (req, res) => {
    const request =
      await FoodRequest.findOne({
        _id: req.params.id,
        receiver: req.user._id,
      }).populate("listing");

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
  }
);

// ======================================================
// CONFIRM DELIVERY
// ======================================================

export const confirmDelivery = asyncHandler(
  async (req, res) => {

    const {
      partial,
      issue,
      ratingRestaurant,
      ratingVolunteer,
    } = req.body;

    const request =
      await FoodRequest.findOne({
        _id: req.params.id,
        receiver: req.user._id,
      }).populate("listing");

    if (!request) {
      throw new ApiError(
        404,
        "Request not found"
      );
    }

    if (
      request.status !== "accepted"
    ){
      throw new ApiError(
        400,
        "Delivery not ready for confirmation"
      );
    }

    // ============================================
    // UPDATE FOOD REQUEST
    // ============================================

    request.delivery = {
      confirmedAt: new Date(),
      partial: !!partial,
      issue: issue || "",
      ratingRestaurant:
        ratingRestaurant || null,
      ratingVolunteer:
        ratingVolunteer || null,
    };

    request.status = issue
      ? "issue_reported"
      : "delivered";

    await request.save();

    // ============================================
    // UPDATE FOOD LISTING
    // ============================================

    await NgoFoodListing.findByIdAndUpdate(
      request.listing._id,
      {
        status: "completed",
      }
    );

    // ============================================
    // UPDATE ORIGINAL DONATION
    // ============================================

    if (request.listing?.donationId) {

      const donation =
        await Donation.findById(
          request.listing.donationId
        );

      if (donation) {

        donation.status =
          issue
            ? "cancelled"
            : "delivered";

        donation.deliveredAt =
          new Date();

        await donation.save();

        console.log(
          "DONATION STATUS UPDATED"
        );
      }
    }

    // ============================================
    // RESPONSE
    // ============================================

    res.status(200).json({
      success: true,
      message:
        "Delivery confirmed successfully",
      request,
    });
  }
);
// ======================================================
// CANCEL REQUEST
// ======================================================

export const cancelRequest = asyncHandler(
  async (req, res) => {

    const request =
      await FoodRequest.findOne({
        _id: req.params.id,
        receiver: req.user._id,
      }).populate("listing");

    if (!request) {
      throw new ApiError(
        404,
        "Request not found"
      );
    }

    if (
      ["delivered", "issue_reported"].includes(
        request.status
      )
    ) {
      throw new ApiError(
        400,
        "Request already finalized"
      );
    }

    request.status = "cancelled";

    await request.save();

    if (request.listing) {

      await NgoFoodListing.findByIdAndUpdate(
        request.listing._id,
        {
          status: "available",
        }
      );

      if (request.listing.donationId) {

        await Donation.findByIdAndUpdate(
          request.listing.donationId,
          {
            status: "pending",
            assignedNgo: null,
          }
        );
      }
    }

    res.status(200).json({
      success: true,
      message:
        "Request cancelled successfully",
      request,
    });
  }
);

// ======================================================
// ACCEPT ASSIGNED DONATION
// ======================================================

export const acceptAssignedDonation = asyncHandler(async (req, res) => {

  const donation = await Donation.findById(req.params.id);

  if (!donation) {
    throw new ApiError(404, "Donation not found");
  }

  if (
    donation.assignedNgo?.toString() !==
    req.user._id.toString()
  ) {
    throw new ApiError(
      403,
      "This donation is not assigned to your NGO"
    );
  }

  donation.status = "matched";

  await donation.save();

  await Notification.updateMany(
    {
      user: req.user._id,

      $or: [
        {
          "meta.donationId":
            donation._id.toString(),
        },
        {
          donationId:
            donation._id,
        },
      ],

      type: {
        $in: [
          "donation_assigned",
          "donation_accepted",
        ],
      },
    },
    {
      $set: {
        type: "donation_accepted_done",
        isRead: true,
        title: "Donation accepted ✅",
        message: "You accepted this donation.",
      },
    }
  );

  const listing = await NgoFoodListing.findOne({
  donationId: donation._id,
});

if (listing) {
  listing.status = "reserved";
  await listing.save();
}

const request = await FoodRequest.create({
  receiver: req.user._id,
  listing: listing?._id,
  donor: donation.donorId,
  requestedQuantity: donation.quantity,
  status: "accepted",
  note: "Accepted directly from NGO notification",
});

  await Notification.create({
    user: donation.donorId,
    donationId: donation._id,
    title: "NGO Accepted Donation",
    message: `${req.user.orgName} accepted your donation.`,
    type: "donation_accepted",
  });

  res.status(200).json({
    success: true,
    message: "Donation accepted successfully",
    request,
  });
});

// ======================================================
// DECLINE ASSIGNED DONATION
// ======================================================

export const declineAssignedDonation =
asyncHandler(async (req, res) => {

  const donation =
    await Donation.findById(
      req.params.id
    );

  if (!donation) {

    throw new ApiError(
      404,
      "Donation not found"
    );
  }

  // ==================================================
  // VALIDATE NGO
  // ==================================================

  if (
    donation.assignedNgo?.toString() !==
    req.user._id.toString()
  ) {

    throw new ApiError(
      403,
      "This donation is not assigned to your NGO"
    );
  }

  // ==================================================
  // RESET DONATION
  // ==================================================

  donation.assignedNgo = null;

  donation.status = "pending";

  await donation.save();

  // ==================================================
  // NOTIFY DONOR
  // ==================================================

  await Notification.create({

    user: donation.donorId,

    donationId: donation._id,

    title:
      "NGO Declined Donation",

    message:
      `${req.user.orgName} declined your donation assignment.`,

    type:
      "donation_rejected",
  });

  res.status(200).json({

    success: true,

    message:
      "Donation declined successfully",
  });
});
