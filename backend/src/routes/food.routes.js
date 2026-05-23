import express from "express";

import {
  allFoodListings,
  foodListingById
} from "../controllers/ngo.food.controller.js";

import {
  protect,
  receiverOnly
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect, receiverOnly);

router.get("/", allFoodListings);

router.get("/:id", foodListingById);

export default router;