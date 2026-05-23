import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/apiError.js";

// ======================================================
// GET NGO PROFILE
// ======================================================

export const getNgoProfile =
  asyncHandler(async (req, res) => {

    const user =
      await User.findById(req.user.id)
        .select("-password");

    if (!user) {
      throw new ApiError(
        404,
        "User not found"
      );
    }

    res.status(200).json({
      success: true,
      user,
    });
  });

// ======================================================
// UPDATE NGO PROFILE
// ======================================================

export const updateNgoProfile =
  asyncHandler(async (req, res) => {

    const user =
      await User.findById(req.user.id);

    if (!user) {
      throw new ApiError(
        404,
        "User not found"
      );
    }

    // ==================================================
    // UPDATE NGO FIELDS
    // ==================================================

    user.orgName =
      req.body.orgName;

    user.orgType =
      req.body.orgType;

    user.registrationNumber =
      req.body.registrationNumber;

    user.contactPerson =
      req.body.contactPerson;

    user.phone =
      req.body.phone;

    user.email =
      req.body.email;

    user.address =
      req.body.address;

    user.city =
      req.body.city;

    user.state =
      req.body.state;

    user.pincode =
      req.body.pincode;

    user.latitude =
      req.body.latitude;

    user.longitude =
      req.body.longitude;

    user.capacity =
      req.body.capacity;

    // ==================================================
    // OPTIONAL DOCUMENT UPDATE
    // ==================================================

    // ==========================================
// DOCUMENTS
// ==========================================

if (
  req.files?.registrationCert?.[0]
) {

  user.verification.registrationCertUrl =
    req.files.registrationCert[0].path;
}

if (
  req.files?.certificate12A?.[0]
) {

  user.verification.certificate12AUrl =
    req.files.certificate12A[0].path;
}

    await user.save();

    res.status(200).json({
      success: true,
      message:
        "Profile updated successfully",
      user,
    });
  });