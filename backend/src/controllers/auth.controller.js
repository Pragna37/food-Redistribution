import jwt from "jsonwebtoken";

import User from "../models/User.js";
import DonorProfile from "../models/DonorProfile.js";

import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";

// ======================================================
// JWT TOKEN
// ======================================================

const tokenFor = (id) =>
  jwt.sign(
    { id },
    process.env.JWT_SECRET,
    {
      expiresIn:
        process.env.JWT_EXPIRES_IN ||
        "7d",
    }
  );

// ======================================================
// PUBLIC USER RESPONSE
// ======================================================

const publicUser = (user) => ({
  id: user._id,

  // DONOR
  name: user.name,
  phoneNumber: user.phoneNumber,
  gender: user.gender,
  age: user.age,
  profileSetupCompleted: user.profileSetupCompleted,

  // NGO
  orgName: user.orgName,
  orgType: user.orgType,
  contactPerson: user.contactPerson,
  phone: user.phone,

  // COMMON
  email: user.email,
  role: user.role,

  verificationStatus:
    user?.verification?.status,
});

// ======================================================
// ADMIN SEEDING
// ======================================================

export const seedAdmin =
  async () => {
    try {
      const exists =
        await User.findOne({
          role: "admin",
        });

      if (exists) return;

      await User.create({
        orgName: "System Admin",

        orgType: "Other",

        contactPerson: "Admin",

        phone:
          process.env.ADMIN_PHONE ||
          "9999999999",

        email:
          process.env.ADMIN_EMAIL,

        password:
          process.env.ADMIN_PASSWORD,

        address: "System",

        capacity: 0,

        role: "admin",

        verification: {
          status: "approved",
        },
      });

      console.log(
        "✅ Admin seeded successfully"
      );
    } catch (err) {
      console.error(
        "❌ Admin seeding failed:",
        err.message
      );
    }
  };

// ======================================================
// REGISTER (DONOR + NGO)
// ======================================================

export const register =
  asyncHandler(async (req, res) => {

    const {
      role,

      // DONOR
      name,
      phoneNumber,
      gender,
      age,

      // NGO
      orgName,
      orgType,
      contactPerson,
      phone,
      address,
      city,
      state,
      pincode,
      registrationNumber,
      latitude,
      longitude,
      capacity,

      // COMMON
      email,
      password,

    } = req.body;

    // ============================================
    // CHECK EXISTING USER
    // ============================================

    const exists =
      await User.findOne({ email });

    if (exists) {
      throw new ApiError(
        409,
        "Email already registered"
      );
    }

    let user;

    // ============================================
    // DONOR REGISTRATION
    // ============================================

    if (role === "donor") {

      // build user / profile objects without passing empty strings
      const userData = {
        name,
        email,
        password,
        phoneNumber,
        role: "donor",
      };

      if (gender) userData.gender = gender;
      if (age !== undefined && age !== null && age !== "") userData.age = Number(age);

      user = await User.create(userData);

      const profileData = {
        donorId: user._id,
        donorName: name,
        email,
        phoneNumber,
      };

      if (gender) profileData.gender = gender;
      if (age !== undefined && age !== null && age !== "") profileData.age = Number(age);

      await DonorProfile.create(profileData);
    }

    // ============================================
    // NGO REGISTRATION
    // ============================================

    else if (role === "receiver") {

      user = await User.create({

        orgName,

        orgType,

        registrationNumber,

        contactPerson,

        phone,

        email,

        password,

        address,

        city,

        state,

        pincode,

        latitude,

        longitude,

        capacity,

        isVerified: false,

        verification: {

          // ======================================
          // DOCUMENT UPLOADS
          // ======================================

          registrationCertUrl:
            req.files
              ?.registrationCertificate?.[0]
              ?.path || "",

          certificate12AUrl:
            req.files
              ?.certificate12A?.[0]
              ?.path || "",

          status: "pending",
        },

        role: "receiver",
      });
    }

    // ============================================
    // INVALID ROLE
    // ============================================

    else {

      throw new ApiError(
        400,
        "Invalid role"
      );
    }

    // ============================================
    // RESPONSE
    // ============================================

    res.status(201).json({

      success: true,

      message:
        `${role} registered successfully`,

      token: tokenFor(user._id),

      user: publicUser(user),
    });
  });
// ======================================================
// LOGIN
// ======================================================

export const login =
  asyncHandler(async (req, res) => {
    const { email, password } =
      req.body;

    // ============================================
    // FIND USER
    // ============================================

    const user =
      await User.findOne({ email });

    if (!user) {
      throw new ApiError(
        401,
        "Invalid email or password"
      );
    }

    // ============================================
    // PASSWORD MATCH
    // ============================================

    const isMatch =
      await user.matchPassword(
        password
      );

    if (!isMatch) {
      throw new ApiError(
        401,
        "Invalid email or password"
      );
    }

    // ============================================
    // RESPONSE
    // ============================================

    res.status(200).json({
      success: true,

      message: "Login successful",

      token: tokenFor(user._id),

      user: publicUser(user),
    });
  });