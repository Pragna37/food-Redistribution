import express from "express";

import {
  protect,
  adminOnly,
} from "../middleware/auth.middleware.js";

import * as c from "../controllers/admin.controller.js";

const router = express.Router();

router.use(protect, adminOnly);

// ──────────────────────────────────────────────────────
// USERS
// ──────────────────────────────────────────────────────

router.get(
  "/users",
  c.allUsers
);
router.delete(
  "/users/:id",
  c.deleteUser
);

router.put(
  "/users/:id",
  c.updateUser
);

// ──────────────────────────────────────────────────────
// NGO MANAGEMENT
// ──────────────────────────────────────────────────────

router.get(
  "/ngos",
  c.allNgos
);

router.get(
  "/ngos/pending",
  c.pendingNgos
);

router.patch(
  "/ngos/:id/approve",
  c.approveNgo
);

router.patch(
  "/ngos/:id/reject",
  c.rejectNgo
);

router.get(
  "/ngos/:id/activity",
  c.ngoActivity
);
router.delete(
  "/ngos/:id",
  c.deleteNgo
);

router.put(
  "/ngos/:id",
  c.updateNgo
);

// ──────────────────────────────────────────────────────
// DONATIONS
// ──────────────────────────────────────────────────────

router.get(
  "/donations",
  c.allDonations
);

router.patch(
  "/donations/:id/assign",
  c.assignNgo
);

router.get(
  "/my-donations",
  c.myDonations
);

router.delete(
  "/donations/:id",
  c.deleteDonation
);

router.put(
  "/donations/:id",
  c.updateDonation
)
// ──────────────────────────────────────────────────────
// REPORTS & STATS
// ──────────────────────────────────────────────────────

router.get(
  "/stats",
  c.stats
);

router.get(
  "/reports/generate",
  c.generateReport
);

// ──────────────────────────────────────────────────────
// SETTINGS
// ──────────────────────────────────────────────────────

router.get(
  "/settings",
  c.getSettings
);

router.patch(
  "/settings/radius",
  c.setDonorRadius
);

export default router;