import Notification from "../models/Notification.js";
import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";

// ======================================================
// GET MY NOTIFICATIONS
// ======================================================

export const myNotifications = asyncHandler(
  async (req, res) => {
    const notifications =
      await Notification.find({
        user: req.user._id,
      })
        .sort({ createdAt: -1 })
        .limit(50);

    res.status(200).json({
      success: true,
      count: notifications.length,
      notifications,
    });
  }
);

// ======================================================
// MARK SINGLE NOTIFICATION AS READ
// ======================================================

export const markNotificationRead =
  asyncHandler(async (req, res) => {
    const notification =
      await Notification.findOneAndUpdate(
        {
          _id: req.params.id,
          user: req.user._id,
        },
        {
          $set: {
            isRead: true,
            readAt: new Date(),
          },
        },
        {
          new: true,
        }
      );

    // ============================================
    // CHECK EXISTENCE
    // ============================================

    if (!notification) {
      throw new ApiError(
        404,
        "Notification not found"
      );
    }

    res.status(200).json({
      success: true,
      message:
        "Notification marked as read",
      notification,
    });
  });

// ======================================================
// MARK ALL NOTIFICATIONS AS READ
// ======================================================

export const markAllNotificationsRead =
  asyncHandler(async (req, res) => {
    await Notification.updateMany(
      {
        user: req.user._id,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      }
    );

    res.status(200).json({
      success: true,
      message:
        "All notifications marked as read",
    });
  });
