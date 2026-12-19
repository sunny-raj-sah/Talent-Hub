
import express from "express";

import {
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../controllers/notification.controller.js";

import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = express.Router();

// All notification operations require authentication.
router.use(protect);

// Both applicants and recruiters can access their own notifications.
router.use(authorize("APPLICANT", "RECRUITER"));

// Get notifications.
router.get("/", getMyNotifications);

// Get unread count.
router.get("/unread-count", getUnreadNotificationCount);

// Mark all notifications as read.
router.patch("/read-all", markAllNotificationsAsRead);

// Mark one notification as read.
router.patch("/:id/read", markNotificationAsRead);

export default router;
