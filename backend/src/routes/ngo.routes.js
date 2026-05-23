import express from "express";
import { body, param } from "express-validator";

import {
  acceptDonation,
  createFoodRequest,
  myRequests,
  requestById,
  confirmDelivery,
  cancelRequest,
  acceptAssignedDonation,
declineAssignedDonation,
} from "../controllers/ngo.controller.js";

import {
  protect,
  receiverOnly
} from "../middleware/auth.middleware.js";

import { validate } from "../middleware/validate.middleware.js";

const router = express.Router();

router.use(protect, receiverOnly);

// Accept donor donation sent from nearby notification
router.post(
  "/donations/:id/accept",
  [param("id").isMongoId()],
  validate,
  acceptDonation
);

// Create request
router.post(
  "/requests",
  [
    body("listingId").isMongoId(),
    body("requestedQuantity").isInt({ min: 1 }),
  ],
  validate,
  createFoodRequest
);

// Get all my requests
router.get("/requests", myRequests);

// Get request by id
router.get(
  "/requests/:id",
  [param("id").isMongoId()],
  validate,
  requestById
);

// Confirm delivery
router.post(
  "/requests/:id/confirm",
  [param("id").isMongoId()],
  validate,
  confirmDelivery
);

// Cancel request
router.post(
  "/requests/:id/cancel",
  [param("id").isMongoId()],
  validate,
  cancelRequest
);

// ======================================================
// ACCEPT ASSIGNED DONATION
// ======================================================

router.post(
  "/donations/:id/accept-assignment",
  [param("id").isMongoId()],
  validate,
  acceptAssignedDonation
);

// ======================================================
// DECLINE ASSIGNED DONATION
// ======================================================

router.post(
  "/donations/:id/decline-assignment",
  [param("id").isMongoId()],
  validate,
  declineAssignedDonation
);

export default router;
