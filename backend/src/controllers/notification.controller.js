
import { getNotificationsSchema } from "../validators/notification.validator.js";

import {
  getMyNotifications as getMyNotificationsService,
  getUnreadNotificationCount as getUnreadNotificationCountService,
  markNotificationAsRead as markNotificationAsReadService,
  markAllNotificationsAsRead as markAllNotificationsAsReadService,
} from "../services/notification.service.js";

// Get logged-in user's notifications.
export const getMyNotifications = async (req, res, next) => {
  try {
    const { page, limit } = getNotificationsSchema.parse(req.query);

    const result = await getMyNotificationsService(
      req.user.id,
      page,
      limit
    );

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get unread notification count.
export const getUnreadNotificationCount = async (
  req,
  res,
  next
) => {
  try {
    const unreadCount = await getUnreadNotificationCountService(
      req.user.id
    );

    return res.status(200).json({
      success: true,
      data: {
        unreadCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Mark one notification as read.
export const markNotificationAsRead = async (req, res, next) => {
  try {
    const notification = await markNotificationAsReadService(
      req.user.id,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      data: {
        notification,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Mark all notifications as read.
export const markAllNotificationsAsRead = async (
  req,
  res,
  next
) => {
  try {
    const result = await markAllNotificationsAsReadService(
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
