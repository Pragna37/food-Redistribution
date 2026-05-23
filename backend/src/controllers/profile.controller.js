import DonorProfile from "../models/DonorProfile.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await DonorProfile.findOne({ donorId: req.user._id }).lean();
  const user = await User.findById(req.user._id).select("name phoneNumber gender age").lean();

  if (!profile) {
    // return a best-effort profile built from user
    return res.json({
      donorName: user?.name || "",
      phoneNumber: user?.phoneNumber || "",
      gender: user?.gender || "",
      age: user?.age || undefined,
    });
  }

  // Merge fields: prefer stored DonorProfile values, fallback to User
  const merged = {
    ...profile,
    donorName: profile.donorName || user?.name || "",
    phoneNumber: profile.phoneNumber || user?.phoneNumber || "",
    gender: profile.gender || user?.gender || "",
    age: profile.age !== undefined && profile.age !== null ? profile.age : user?.age,
  };

  res.json(merged);
});

export const updateProfile = asyncHandler(async (req, res) => {
  // Build profile payload matching DonorProfile model
  const profilePayload = {};

  // only include fields when they are present and non-empty
  if (req.body.donorName) profilePayload.donorName = req.body.donorName;
  else if (req.user.name) profilePayload.donorName = req.user.name;

  if (req.body.email) profilePayload.email = req.body.email;
  else if (req.user.email) profilePayload.email = req.user.email;

  if (req.body.phoneNumber) profilePayload.phoneNumber = req.body.phoneNumber;
  else if (req.user.phoneNumber) profilePayload.phoneNumber = req.user.phoneNumber;

  if (typeof req.body.gender === "string" && req.body.gender.trim() !== "") {
    profilePayload.gender = req.body.gender;
  } else if (req.user.gender) {
    profilePayload.gender = req.user.gender;
  }

  if (req.body.age !== undefined && req.body.age !== null && req.body.age !== "") {
    profilePayload.age = Number(req.body.age);
  } else if (req.user.age !== undefined && req.user.age !== null) {
    profilePayload.age = req.user.age;
  }

  if (req.body.address) profilePayload.address = req.body.address;
  if (req.body.city) profilePayload.city = req.body.city;
  if (req.body.state) profilePayload.state = req.body.state;
  if (req.body.pincode) profilePayload.pincode = req.body.pincode;

  profilePayload.donorId = req.user._id;

  // Normalize location: accept either `location.coordinates` or `latitude`/`longitude`
  let lat;
  let lng;

  if (req.body.location && Array.isArray(req.body.location.coordinates) && req.body.location.coordinates.length >= 2) {
    // Expecting [lng, lat]
    lng = Number(req.body.location.coordinates[0]);
    lat = Number(req.body.location.coordinates[1]);
  } else if (req.body.latitude != null && req.body.longitude != null) {
    lat = Number(req.body.latitude);
    lng = Number(req.body.longitude);
  }

  if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
    profilePayload.location = { type: "Point", coordinates: [lng, lat] };
  }

  const profile = await DonorProfile.findOneAndUpdate(
    { donorId: req.user._id },
    { $set: profilePayload },
    { new: true, runValidators: true, upsert: true, setDefaultsOnInsert: true }
  );

  // Sync some fields to User model (keep email unchanged to avoid auth issues)
  const userUpdate = { profileSetupCompleted: true };

  if (profilePayload.donorName) userUpdate.name = profilePayload.donorName;
  if (profilePayload.phoneNumber) userUpdate.phoneNumber = profilePayload.phoneNumber;
  if (profilePayload.gender) userUpdate.gender = profilePayload.gender;
  if (profilePayload.age !== undefined && profilePayload.age !== null) userUpdate.age = profilePayload.age;

  if (profilePayload.location) {
    userUpdate.latitude = profilePayload.location.coordinates[1];
    userUpdate.longitude = profilePayload.location.coordinates[0];
  }

  await User.findByIdAndUpdate(req.user._id, userUpdate);

  res.json(profile);
});

export const skipProfile = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user._id, { profileSetupCompleted: true }, { new: true }).select("-password");
  res.json({ user: { id: user._id, name: user.name, email: user.email, phoneNumber: user.phoneNumber, role: user.role, profileSetupCompleted: true } });
});
