import express from "express";
import { body, param, query } from "express-validator";
import {
  cancelDonation,
  createDonation,
  createFeedback,
  dashboard,
  deleteDonation,
  donationById,
  myDonations,
  myFeedback,
  updateFeedback,
  deleteFeedback,
  nearbyNgos,
  trackStatus,
  updateDonation
} from "../controllers/donor.controller.js";
import { getProfile, skipProfile, updateProfile } from "../controllers/profile.controller.js";
import { uploadImages } from "../controllers/upload.controller.js";
import { donorOnly, protect } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = express.Router();
router.use(protect, donorOnly);

const id = [param("id").isMongoId()];
const donationRules = [
  body("donationType").isIn(["marriage", "restaurant", "party", "personal", "birthday", "donation", "other"]),
  body("foodCategory").isIn(["veg", "non-veg", "both"]),
  body("foodName").trim().isLength({ min: 2 }),
  body("quantity").isInt({ min: 1 }),
  body("servesPeople").isInt({ min: 1 }),
  body("itemCount").isInt({ min: 1 }),
  body("expiryTime").isISO8601().toDate(),
  body("pickupLocation.coordinates").isArray({ min: 2, max: 2 })
];

router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.patch("/profile/skip", skipProfile);
router.post("/upload", upload.array("images", 5), uploadImages);
router.get("/dashboard", dashboard);
router.get("/donations", myDonations);
router.post("/donations", donationRules, validate, createDonation);
router.get("/donations/:id", id, validate, donationById);
router.put("/donations/:id", id, validate, updateDonation);
router.delete("/donations/:id", id, validate, deleteDonation);
router.get("/donations/:id/status", id, validate, trackStatus);
router.patch("/donations/:id/cancel", id, validate, cancelDonation);
router.get("/ngos/nearby", [query("lng").isFloat(), query("lat").isFloat()], validate, nearbyNgos);
router.post("/feedback", [body("donationId").isMongoId(), body("rating").isInt({ min: 1, max: 5 })], validate, createFeedback);
router.get("/feedback", myFeedback);
router.put(
  "/feedback/:id",
  [param("id").isMongoId(), body("rating").optional().isInt({ min: 1, max: 5 }), body("message").optional().isString().isLength({ max: 500 })],
  validate,
  updateFeedback
);
router.delete("/feedback/:id", id, validate, deleteFeedback);

export default router;
