import jwt from "jsonwebtoken";

import User from "../models/User.js";

import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";

// ======================================================
// PROTECT MIDDLEWARE
// ======================================================

export const protect = asyncHandler(
  async (req, _res, next) => {

    const header =
      req.headers.authorization;

    // ==================================================
    // CHECK TOKEN
    // ==================================================

    if (
      !header ||
      !header.startsWith("Bearer ")
    ) {
      throw new ApiError(
        401,
        "Token required"
      );
    }

    // ==================================================
    // EXTRACT TOKEN
    // ==================================================

    const token =
      header.split(" ")[1];

    // ==================================================
    // VERIFY TOKEN
    // ==================================================

    let decoded;

    try {
      decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );
    } catch (err) {
      throw new ApiError(
        401,
        "Invalid token"
      );
    }

    // ==================================================
    // FIND USER
    // ==================================================

    const user =
      await User.findById(decoded.id)
        .select("-password");

    if (!user) {
      throw new ApiError(
        401,
        "User not found"
      );
    }

    // ==================================================
    // OPTIONAL NGO VERIFICATION CHECK
    // ==================================================

    if (
      user.role === "receiver"
    ) {

      // Block rejected NGOs
      if (
        user.verification?.status ===
        "rejected"
      ) {
        throw new ApiError(
          403,
          "NGO verification rejected"
        );
      }

      // OPTIONAL:
      // Prevent unapproved NGOs
      // Uncomment if needed

      /*
      if (
        user.verification?.status !==
        "approved"
      ) {
        throw new ApiError(
          403,
          "NGO verification pending approval"
        );
      }
      */
    }

    // ==================================================
    // ATTACH USER
    // ==================================================

    req.user = user;

    next();
  }
);

// ======================================================
// DONOR ONLY
// ======================================================

export const donorOnly = (
  req,
  _res,
  next
) => {

  if (
    req.user.role !== "donor"
  ) {
    throw new ApiError(
      403,
      "Donor access only"
    );
  }

  next();
};

// ======================================================
// RECEIVER / NGO ONLY
// ======================================================

export const receiverOnly = (
  req,
  _res,
  next
) => {

  if (
    req.user.role !== "receiver"
  ) {
    throw new ApiError(
      403,
      "Receiver access only"
    );
  }

  next();
};

// ======================================================
// ADMIN ONLY
// ======================================================

export const adminOnly = (
  req,
  _res,
  next
) => {

  if (
    req.user.role !== "admin"
  ) {
    throw new ApiError(
      403,
      "Admin access only"
    );
  }

  next();
};

// ======================================================
// MULTI ROLE AUTHORIZATION
// Example:
// authorizeRoles("admin", "receiver")
// ======================================================

export const authorizeRoles =
  (...roles) =>
  (req, _res, next) => {

    if (
      !roles.includes(
        req.user.role
      )
    ) {
      throw new ApiError(
        403,
        `Access denied for role: ${req.user.role}`
      );
    }

    next();
  };