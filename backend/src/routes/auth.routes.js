import express from "express";
import { body } from "express-validator";
import multer from "multer";

import {
  login,
  register,
} from "../controllers/auth.controller.js";

import { validate } from "../middleware/validate.middleware.js";

const router = express.Router();

// ======================================================
// MULTER CONFIG
// ======================================================

const upload = multer({
  dest: "uploads/",
});

// ======================================================
// REGISTER
// ======================================================

router.post(

  "/register",

  // ====================================================
  // FILE UPLOADS
  // ====================================================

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

  [

    // ==================================================
    // COMMON VALIDATIONS
    // ==================================================

    body("role")
      .isIn(["donor", "receiver"])
      .withMessage(
        "Role must be donor or receiver"
      ),

    body("email")
      .isEmail()
      .normalizeEmail(),

    body("password")
      .isLength({ min: 6 }),

    // ==================================================
    // DONOR VALIDATIONS
    // ==================================================

    body("name")
      .if(body("role").equals("donor"))
      .trim()
      .isLength({ min: 2 }),

    body("phoneNumber")
      .if(body("role").equals("donor"))
      .trim()
      .isLength({ min: 10 }),

    // ==================================================
    // NGO / RECEIVER VALIDATIONS
    // ==================================================

    body("orgName")
      .if(body("role").equals("receiver"))
      .trim()
      .isLength({ min: 2 })
      .withMessage(
        "Organization name is required"
      ),

    body("orgType")
      .if(body("role").equals("receiver"))
      .isIn([
        "NGO",
        "Shelter",
        "Food Bank",
        "Community Kitchen",
        "Other",
      ])
      .withMessage(
        "Invalid organization type"
      ),

    body("registrationNumber")
      .if(body("role").equals("receiver"))
      .trim()
      .notEmpty()
      .withMessage(
        "Registration number is required"
      ),

    body("contactPerson")
      .if(body("role").equals("receiver"))
      .trim()
      .isLength({ min: 2 })
      .withMessage(
        "Contact person name is required"
      ),

    body("phone")
      .if(body("role").equals("receiver"))
      .trim()
      .isLength({ min: 10 })
      .withMessage(
        "Valid phone number is required"
      ),

    body("address")
      .if(body("role").equals("receiver"))
      .trim()
      .isLength({ min: 5 })
      .withMessage(
        "Address is required"
      ),

    body("city")
      .if(body("role").equals("receiver"))
      .trim()
      .notEmpty()
      .withMessage(
        "City is required"
      ),

    body("state")
      .if(body("role").equals("receiver"))
      .trim()
      .notEmpty()
      .withMessage(
        "State is required"
      ),

    body("pincode")
      .if(body("role").equals("receiver"))
      .trim()
      .isLength({ min: 4 })
      .withMessage(
        "Valid pincode is required"
      ),

    body("latitude")
      .if(body("role").equals("receiver"))
      .isFloat()
      .withMessage(
        "Latitude is required"
      ),

    body("longitude")
      .if(body("role").equals("receiver"))
      .isFloat()
      .withMessage(
        "Longitude is required"
      ),

    body("capacity")
      .if(body("role").equals("receiver"))
      .isInt({ min: 1 })
      .withMessage(
        "Capacity must be greater than 0"
      ),
  ],

  validate,

  register
);

// ======================================================
// LOGIN
// ======================================================

router.post(
  "/login",

  [
    body("email").isEmail(),

    body("password").notEmpty(),
  ],

  validate,

  login
);

export default router;