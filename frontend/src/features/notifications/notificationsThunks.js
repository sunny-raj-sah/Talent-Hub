
import { createAsyncThunk } from "@reduxjs/toolkit";

import {
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../api/notifications.api";

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

export const fetchNotificationsThunk = createAsyncThunk(
  "notifications/fetchNotifications",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await getMyNotifications(params);

      if (!response?.success) {
        return rejectWithValue(
          response?.message || "Failed to fetch notifications."
        );
      }

      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchUnreadNotificationCountThunk = createAsyncThunk(
  "notifications/fetchUnreadCount",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getUnreadNotificationCount();

      if (!response?.success) {
        return rejectWithValue(
          response?.message || "Failed to fetch unread count."
        );
      }

      return response.data.unreadCount;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const markNotificationAsReadThunk = createAsyncThunk(
  "notifications/markAsRead",
  async (notificationId, { rejectWithValue }) => {
    try {
      const response = await markNotificationAsRead(notificationId);

      if (!response?.success) {
        return rejectWithValue(
          response?.message || "Failed to mark notification as read."
        );
      }

      return response.data.notification;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const markAllNotificationsAsReadThunk = createAsyncThunk(
  "notifications/markAllAsRead",
  async (_, { rejectWithValue }) => {
    try {
      const response = await markAllNotificationsAsRead();

      if (!response?.success) {
        return rejectWithValue(
          response?.message || "Failed to mark all notifications as read."
        );
      }

      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);
