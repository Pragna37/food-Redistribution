import express from "express";

import {
  myNotifications,
  markNotificationRead,
  markAllNotificationsRead
} from "../controllers/ngo.notification.controller.js";

import {
  protect
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/", myNotifications);

router.post("/:id/read", markNotificationRead);

router.post("/read-all", markAllNotificationsRead);

export default router;