import express from "express";

import {
  createRequest,
  getRequestById,
  cancelRequest,
  confirmDelivery,
} from "../controllers/request.controller.js";

import {
  protect,
  receiverOnly,
} from "../middleware/auth.middleware.js";

const router = express.Router();

// ======================================================
// PROTECTED NGO ROUTES
// ======================================================

router.use(protect, receiverOnly);

// ======================================================
// CREATE REQUEST
// ======================================================

router.post("/", createRequest);

// ======================================================
// GET SINGLE REQUEST
// ======================================================

router.get("/:id", getRequestById);

// ======================================================
// CANCEL REQUEST
// ======================================================

router.post("/:id/cancel", cancelRequest);

// ======================================================
// CONFIRM DELIVERY
// ======================================================

router.post("/:id/confirm", confirmDelivery);

export default router;