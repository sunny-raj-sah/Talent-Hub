 
import mongoose from "mongoose";

import Notification from "../models/Notification.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const validateObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createError("Invalid ID.", 400);
  }
};

// Create a notification idempotently.
export const createNotification = async (notificationData) => {
  if (!notificationData.eventId) {
    throw new Error("Notification eventId is required.");
  }

  try {
    return await Notification.findOneAndUpdate(
      {
        eventId: notificationData.eventId,
      },
      {
        $setOnInsert: notificationData,
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );
  } catch (error) {
    // Another worker may have inserted the same event first.
    if (error.code === 11000) {
      const existingNotification = await Notification.findOne({
        eventId: notificationData.eventId,
      });

      if (existingNotification) {
        return existingNotification;
      }
    }

    throw error;
  }
};

// Get notifications belonging to the logged-in user.
export const getMyNotifications = async (
  userId,
  page = 1,
  limit = 20
) => {
  validateObjectId(userId);

  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find({
      recipient: userId,
    })
      .populate({
        path: "sender",
        select: "name",
      })
      .populate({
        path: "job",
        select: "title company",
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Notification.countDocuments({
      recipient: userId,
    }),

    Notification.countDocuments({
      recipient: userId,
      isRead: false,
    }),
  ]);

  return {
    notifications,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    unreadCount,
  };
};

// Get unread notification count.
export const getUnreadNotificationCount = async (userId) => {
  validateObjectId(userId);

  return Notification.countDocuments({
    recipient: userId,
    isRead: false,
  });
};

// Mark one notification as read.
export const markNotificationAsRead = async (
  userId,
  notificationId
) => {
  validateObjectId(userId);
  validateObjectId(notificationId);

  const notification = await Notification.findOneAndUpdate(
    {
      _id: notificationId,
      recipient: userId,
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (notification) {
    return notification;
  }

  // Check whether it was already read or does not belong to this user.
  const existingNotification = await Notification.findOne({
    _id: notificationId,
    recipient: userId,
  });

  if (!existingNotification) {
    throw createError("Notification not found.", 404);
  }

  return existingNotification;
};

// Mark all notifications as read.
export const markAllNotificationsAsRead = async (userId) => {
  validateObjectId(userId);

  const result = await Notification.updateMany(
    {
      recipient: userId,
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    }
  );

  return {
    modifiedCount: result.modifiedCount,
  };
};
