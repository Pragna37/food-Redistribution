import express from "express";
import multer from "multer";

import {
  protect,
  receiverOnly,
} from "../middleware/auth.middleware.js";

import {
  getNgoProfile,
  updateNgoProfile,
} from "../controllers/ngo.profile.controller.js";

const router = express.Router();

const upload = multer({
  dest: "uploads/",
});

// ======================================================
// GET PROFILE
// ======================================================

router.get(
  "/ngo",
  protect,
  receiverOnly,
  getNgoProfile
);

// ======================================================
// UPDATE PROFILE
// ======================================================

router.put(
  "/ngo",
  protect,
  receiverOnly,

  upload.fields([
    {
      name: "registrationCert",
      maxCount: 1,
    },
    {
      name: "certificate12A",
      maxCount: 1,
    },
  ]),

  updateNgoProfile
);

export default router;