import api from "./axios";

// Fetch the logged-in user's notifications.
export const getMyNotifications = async (params = {}) => {
  const response = await api.get("/notifications", {
    params,
  });

  return response.data;
};

// Fetch the unread notification count.
export const getUnreadNotificationCount = async () => {
  const response = await api.get("/notifications/unread-count");

  return response.data;
};

// Mark one notification as read.
export const markNotificationAsRead = async (notificationId) => {
  const response = await api.patch(
    `/notifications/${notificationId}/read`
  );

  return response.data;
};

// Mark all notifications as read.
export const markAllNotificationsAsRead = async () => {
  const response = await api.patch("/notifications/read-all");

  return response.data;
};