
import { createSlice } from "@reduxjs/toolkit";

import {
  fetchNotificationsThunk,
  fetchUnreadNotificationCountThunk,
  markNotificationAsReadThunk,
  markAllNotificationsAsReadThunk,
} from "./notificationsThunks";

import {
  loginThunk,
  registerApplicantThunk,
  registerRecruiterThunk,
  initializeAuthThunk,
  logoutThunk,
} from "../auth/authThunks";

const createInitialState = () => ({
  notifications: [],
  pagination: {
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  },
  unreadCount: 0,

  isLoading: false,
  isUnreadCountLoading: false,
  isMarkingAllRead: false,

  updatingIds: [],
  error: null,
});

const initialState = createInitialState();

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,

  reducers: {
    clearNotificationsError: (state) => {
      state.error = null;
    },

    resetNotifications: () => createInitialState(),
  },

  extraReducers: (builder) => {
    builder
      // Reset notification data during authentication transitions.
      .addCase(loginThunk.pending, () => createInitialState())
      .addCase(registerApplicantThunk.pending, () => createInitialState())
      .addCase(registerRecruiterThunk.pending, () => createInitialState())
      .addCase(initializeAuthThunk.pending, () => createInitialState())
      .addCase(logoutThunk.pending, () => createInitialState())

      // Fetch notifications.
      .addCase(fetchNotificationsThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotificationsThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notifications = action.payload.notifications || [];
        state.pagination =
          action.payload.pagination || createInitialState().pagination;
        state.unreadCount =
          action.payload.unreadCount ?? state.unreadCount;
      })
      .addCase(fetchNotificationsThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Failed to fetch notifications.";
      })

      // Fetch unread count.
      .addCase(fetchUnreadNotificationCountThunk.pending, (state) => {
        state.isUnreadCountLoading = true;
      })
      .addCase(fetchUnreadNotificationCountThunk.fulfilled, (state, action) => {
        state.isUnreadCountLoading = false;
        state.unreadCount = action.payload;
      })
      .addCase(fetchUnreadNotificationCountThunk.rejected, (state) => {
        state.isUnreadCountLoading = false;
      })

      // Mark one notification as read.
      .addCase(markNotificationAsReadThunk.pending, (state, action) => {
        const notificationId = action.meta.arg;

        if (!state.updatingIds.includes(notificationId)) {
          state.updatingIds.push(notificationId);
        }
      })
      .addCase(markNotificationAsReadThunk.fulfilled, (state, action) => {
        const updatedNotification = action.payload;
        const notificationId = updatedNotification._id;

        state.updatingIds = state.updatingIds.filter(
          (id) => id !== notificationId
        );

        const existingNotification = state.notifications.find(
          (notification) => notification._id === notificationId
        );

        if (existingNotification && !existingNotification.isRead) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }

        state.notifications = state.notifications.map((notification) =>
          notification._id === notificationId
            ? updatedNotification
            : notification
        );
      })
      .addCase(markNotificationAsReadThunk.rejected, (state, action) => {
        const notificationId = action.meta.arg;

        state.updatingIds = state.updatingIds.filter(
          (id) => id !== notificationId
        );

        state.error =
          action.payload || "Failed to mark notification as read.";
      })

      // Mark all notifications as read.
      .addCase(markAllNotificationsAsReadThunk.pending, (state) => {
        state.isMarkingAllRead = true;
        state.error = null;
      })
      .addCase(markAllNotificationsAsReadThunk.fulfilled, (state) => {
        state.isMarkingAllRead = false;
        state.unreadCount = 0;

        state.notifications = state.notifications.map((notification) => ({
          ...notification,
          isRead: true,
          readAt: notification.readAt || new Date().toISOString(),
        }));
      })
      .addCase(markAllNotificationsAsReadThunk.rejected, (state, action) => {
        state.isMarkingAllRead = false;
        state.error =
          action.payload || "Failed to mark all notifications as read.";
      });
  },
});

export const {
  clearNotificationsError,
  resetNotifications,
} = notificationsSlice.actions;

export default notificationsSlice.reducer;
