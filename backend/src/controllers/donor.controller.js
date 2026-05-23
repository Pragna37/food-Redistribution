import Donation from "../models/Donation.js";
import FoodImage from "../models/FoodImage.js";
import Ngo from "../models/User.js";
import Setting from "../models/Setting.js";
import Feedback from "../models/Feedback.js";
import Notification from "../models/Notification.js";
import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import NgoFoodListing from "../models/NgoFoodListing.js";

const distanceKm = (fromLng, fromLat, toLng, toLat) => {
  const toRad = (value) => (Number(value) * Math.PI) / 180;
  const radius = 6371;
  const dLat = toRad(toLat - fromLat);
  const dLng = toRad(toLng - fromLng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(fromLat)) *
      Math.cos(toRad(toLat)) *
      Math.sin(dLng / 2) ** 2;

  return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const formatNgo = (ngo, distance) => ({
  _id: ngo._id,
  id: ngo._id,
  name: ngo.orgName || ngo.name || "Registered NGO",
  orgName: ngo.orgName,
  contactPerson: ngo.contactPerson,
  phone: ngo.phone,
  address: ngo.address,
  latitude: Number(ngo.latitude),
  longitude: Number(ngo.longitude),
  distanceKm: Number(distance.toFixed(2)),
  location: {
    type: "Point",
    coordinates: [Number(ngo.longitude), Number(ngo.latitude)],
  },
});

const nearby = async (lng, lat, radiusKm) => {
  const pickupLng = Number(lng);
  const pickupLat = Number(lat);
  const ngos = await Ngo.find({
    role: "receiver",
    latitude: { $exists: true },
    longitude: { $exists: true },
    "verification.status": { $ne: "rejected" },
  })
    .select("orgName name contactPerson phone address latitude longitude verification")
    .lean();

  return ngos
    .map((ngo) => ({
      ngo,
      distance: distanceKm(pickupLng, pickupLat, ngo.longitude, ngo.latitude),
    }))
    .filter(({ distance }) => distance <= Number(radiusKm))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 30)
    .map(({ ngo, distance }) => formatNgo(ngo, distance));
};

const notifyUser = async (io, userId, payload) => {
  const notification = await Notification.create({
    user: userId,
    ...payload,
  });

  io?.to(`user:${userId.toString()}`).emit(
    "notification",
    notification.toJSON()
  );

  return notification;
};

const notifyAdmins = async (io, payload) => {
  const admins = await Ngo.find({ role: "admin" }).select("_id").lean();
  await Promise.all(
    admins.map((admin) => notifyUser(io, admin._id, payload))
  );
};

export const dashboard = asyncHandler(async (req, res) => {
  const rows = await Donation.aggregate([{ $match: { donorId: req.user._id, deletedAt: null } }, { $group: { _id: "$status", count: { $sum: 1 } } }]);
  const data = { totalDonations: 0, pending: 0, matched: 0, picked: 0, delivered: 0, expired: 0, cancelled: 0 };
  rows.forEach((row) => { data[row._id] = row.count; data.totalDonations += row.count; });
  res.json(data);
});

export const createDonation = asyncHandler(async (req, res) => {
  try{
  const donation = await Donation.create({
    ...req.body,
    donorId: req.user._id,
    donorName: req.user.name,
    images: [],
  });

  // ======================================================
  // HANDLE IMAGES
  // ======================================================

  const imageUuids = req.body.imageUuids || [];

  if (imageUuids.length) {
    const records = await FoodImage.find({
      uuid: { $in: imageUuids },
      donorId: req.user._id,
    });

    donation.images = records.map((i) => ({
      uuid: i.uuid,
      url: i.url,
      publicId: i.publicId,
    }));

    await FoodImage.updateMany(
      {
        uuid: { $in: imageUuids },
      },
      {
        donationId: donation._id,
        foodName: donation.foodName,
      }
    );

    await donation.save();
  }

  // ======================================================
  // CREATE NGO FOOD LISTING
  // ======================================================

  await NgoFoodListing.create({
     donationId: donation._id,

    restaurantName:
      donation.donorName ||
      "Food Donor",

    foodName: donation.foodName,

    foodType:
      donation.foodCategory === "both"
        ? "Mixed"
        : donation.foodCategory ===
          "non-veg"
        ? "Non-Veg"
        : "Veg",

    description:
      donation.description,

    quantityServes:
      donation.servesPeople,

    expiresAt:
      donation.expiryTime,

    distanceKm: 2.5,

    pickupWindow:
      "Available for pickup",

    imageUrl:
      donation.images?.[0]?.url || "",

    status: "available",
  });

  // ======================================================
  // FIND NEARBY NGOS
  // ======================================================

  const radiusKm =
    await Setting.getDonorRadiusKm();

  const [lng, lat] =
    donation.pickupLocation.coordinates;

  const nearbyNgos =
    await nearby(
      lng,
      lat,
      radiusKm
    );

  // ======================================================
  // CREATE NOTIFICATIONS
  // ======================================================

  const io = req.app.get("io");

  await notifyUser(io, req.user._id, {
    donationId: donation._id,
    title: "Donation submitted",
    message: nearbyNgos.length
      ? `${nearbyNgos.length} NGO(s) found within ${radiusKm} km. Nearby NGOs were notified directly.`
      : "No NGO found in radius. Admin support has been requested.",
    type: "donation_created",
    meta: {
      donationId: donation._id.toString(),
      nearbyNgoCount: nearbyNgos.length,
      radiusKm,
      needsAdminSupport: nearbyNgos.length === 0,
    },
  });

  if (nearbyNgos.length) {
    await Promise.all(
      nearbyNgos.map((ngo) =>
        notifyUser(io, ngo._id, {
          donationId: donation._id,
          title: "New food donation nearby",
          message: `${donation.foodName} is available ${ngo.distanceKm} km from your NGO.`,
          type: "new_food_nearby",
          meta: {
            donationId: donation._id.toString(),
            donorName: donation.donorName,
            foodName: donation.foodName,
            servesPeople: donation.servesPeople,
            pickupAddress: donation.pickupAddress,
            distanceKm: ngo.distanceKm,
          },
        })
      )
    );
  } else {
    await notifyAdmins(io, {
      donationId: donation._id,
      title: "Admin support needed",
      message: `No NGO was found within ${radiusKm} km for "${donation.foodName}".`,
      type: "system",
      meta: {
        donationId: donation._id.toString(),
        needsAdminSupport: true,
      },
    });
  }

  // ======================================================
  // RESPONSE
  // ======================================================

  res.status(201).json({
    donation,
    nearbyNgos,
    radiusKm,
  });
} catch (err) {
    console.error("DONATION ERROR =>", err);

    res.status(500).json({
      success: false,
      message: err.message,
      error: err,
    });
  }
});

export const myDonations = asyncHandler(async (req, res) => {
  const filter = { donorId: req.user._id, deletedAt: null };
  if (req.query.status) filter.status = req.query.status;
  // include capacity and contactPerson so donor can contact assigned NGO and see member/capacity info
  const donations = await Donation.find(filter)
    .populate("assignedNgo", "name orgName contactPerson phone phoneNumber address location latitude longitude capacity")
    .sort({ createdAt: -1 });

  // normalize assignedNgo so capacity key is always present (null if not provided)
  const normalized = donations.map((doc) => {
    const d = doc.toObject ? doc.toObject() : doc;
    if (d.assignedNgo) {
      d.assignedNgo.capacity = d.assignedNgo.capacity != null ? d.assignedNgo.capacity : null;
    }
    return d;
  });

  // If capacity is missing for some assignedNgo entries (older records or embedded objects),
  // try fetching it from the users collection using the id field.
  await Promise.all(
    normalized.map(async (d) => {
      if (d.assignedNgo && (d.assignedNgo.capacity === null || d.assignedNgo.capacity === undefined)) {
        const ngoId = d.assignedNgo._id || d.assignedNgo.id;
        if (ngoId) {
          try {
            const u = await Ngo.findById(ngoId).select("capacity").lean();
            if (u) d.assignedNgo.capacity = u.capacity != null ? u.capacity : null;
          } catch (e) {
            /* ignore */
          }
        }
      }
    })
  );

  res.json(normalized);
});

export const donationById = asyncHandler(async (req, res) => {
  const donationDoc = await Donation.findOne({ _id: req.params.id, donorId: req.user._id, deletedAt: null }).populate("assignedNgo", "name orgName contactPerson phone phoneNumber address location latitude longitude capacity");
  if (!donationDoc) throw new ApiError(404, "Donation not found");
  const donation = donationDoc.toObject ? donationDoc.toObject() : donationDoc;
  if (donation.assignedNgo) {
    donation.assignedNgo.capacity = donation.assignedNgo.capacity != null ? donation.assignedNgo.capacity : null;
  }
  // attempt to backfill capacity from users table when missing
  if (donation.assignedNgo && (donation.assignedNgo.capacity === null || donation.assignedNgo.capacity === undefined)) {
    const ngoId = donation.assignedNgo._id || donation.assignedNgo.id;
    if (ngoId) {
      try {
        const u = await Ngo.findById(ngoId).select("capacity").lean();
        if (u) donation.assignedNgo.capacity = u.capacity != null ? u.capacity : null;
      } catch (e) {
        /* ignore */
      }
    }
  }
  res.json(donation);
});

export const updateDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findOne({ _id: req.params.id, donorId: req.user._id, deletedAt: null });
  if (!donation) throw new ApiError(404, "Donation not found");
  if (donation.status !== "pending") throw new ApiError(400, "Can edit only pending donation");
  Object.assign(donation, req.body);
  await donation.save();
  res.json(donation);
});

export const deleteDonation = asyncHandler(async (req, res) => {
  await Donation.findOneAndUpdate({ _id: req.params.id, donorId: req.user._id }, { deletedAt: new Date() });
  res.json({ message: "Donation deleted" });
});

export const cancelDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findOne({ _id: req.params.id, donorId: req.user._id });
  if (!donation) throw new ApiError(404, "Donation not found");
  if (!["pending", "matched"].includes(donation.status)) throw new ApiError(400, "Cannot cancel after pickup");
  donation.status = "cancelled";
  await donation.save();
  res.json(donation);
});

export const trackStatus = asyncHandler(async (req, res) => {
  const donationDoc = await Donation.findOne({ _id: req.params.id, donorId: req.user._id }).populate("assignedNgo", "name orgName contactPerson phone phoneNumber address location latitude longitude capacity");
  if (!donationDoc) throw new ApiError(404, "Donation not found");
  const donation = donationDoc.toObject ? donationDoc.toObject() : donationDoc;
  if (donation.assignedNgo) {
    donation.assignedNgo.capacity = donation.assignedNgo.capacity != null ? donation.assignedNgo.capacity : null;
  }
  if (donation.assignedNgo && (donation.assignedNgo.capacity === null || donation.assignedNgo.capacity === undefined)) {
    const ngoId = donation.assignedNgo._id || donation.assignedNgo.id;
    if (ngoId) {
      try {
        const u = await Ngo.findById(ngoId).select("capacity").lean();
        if (u) donation.assignedNgo.capacity = u.capacity != null ? u.capacity : null;
      } catch (e) {
        /* ignore */
      }
    }
  }
  res.json({ status: donation.status, assignedNgo: donation.assignedNgo, deliveredAt: donation.deliveredAt });
});

export const nearbyNgos = asyncHandler(async (req, res) => {
  const radiusKm = await Setting.getDonorRadiusKm();
  res.json({ radiusKm, ngos: await nearby(req.query.lng, req.query.lat, radiusKm) });
});

export const createFeedback = asyncHandler(async (req, res) => {
  // find donation by id first
  const donation = await Donation.findById(req.body.donationId);

  if (!donation) {
    throw new ApiError(404, "Donation not found");
  }

  // ensure this donation belongs to the requesting donor
  if (donation.donorId?.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "This donation does not belong to you");
  }

  // allow feedback only after delivery (status delivered or deliveredAt set)
  if (donation.status !== "delivered" && !donation.deliveredAt) {
    throw new ApiError(400, `Feedback allowed only after delivery (current status: ${donation.status})`);
  }

  // require assigned NGO to be present
  if (!donation.assignedNgo) {
    throw new ApiError(400, "Feedback allowed only after NGO delivery");
  }

  // ensure ngoId is stored as an ObjectId (handle populated or raw id)
  const ngoId = donation.assignedNgo._id ? donation.assignedNgo._id : donation.assignedNgo;

  const created = await Feedback.create({ donorId: req.user._id, ngoId, ...req.body });
  res.status(201).json(created);
});

export const myFeedback = asyncHandler(async (req, res) => {
  res.json(await Feedback.find({ donorId: req.user._id }).populate("donationId", "foodName").populate("ngoId", "name orgName").sort({ createdAt: -1 }));
});

export const updateFeedback = asyncHandler(async (req, res) => {
  const fb = await Feedback.findById(req.params.id);
  if (!fb) throw new ApiError(404, "Feedback not found");

  // only the donor who created the feedback can edit
  if (fb.donorId?.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Not allowed to edit this feedback");
  }

  if (req.body.rating !== undefined) fb.rating = req.body.rating;
  if (req.body.message !== undefined) fb.message = req.body.message;

  await fb.save();
  res.json(fb);
});

export const deleteFeedback = asyncHandler(async (req, res) => {
  const fb = await Feedback.findById(req.params.id);
  if (!fb) throw new ApiError(404, "Feedback not found");

  // only the donor who created the feedback can delete
  if (fb.donorId?.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Not allowed to delete this feedback");
  }

  await Feedback.findByIdAndDelete(req.params.id);
  res.json({ message: "Feedback deleted" });
});
