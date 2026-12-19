
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  fetchNotificationsThunk,
  fetchUnreadNotificationCountThunk,
  markNotificationAsReadThunk,
  markAllNotificationsAsReadThunk,
} from "../../features/notifications/notificationsThunks";

import "../../styles/notifications.css";

const getId = (value) => {
  if (!value) return null;

  if (typeof value === "string") return value;

  return value._id || value.id || null;
};

const formatNotificationDate = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(parsedDate);
};

function NotificationBell() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const {
    notifications,
    unreadCount,
    isLoading,
    isMarkingAllRead,
    updatingIds,
    error,
  } = useSelector((state) => state.notifications);

  const [isOpen, setIsOpen] = useState(false);

  // Fetch unread count and refresh periodically.
//   useEffect(() => {
//     if (!isAuthenticated || !user) return undefined;

//     dispatch(fetchUnreadNotificationCountThunk());

//     const intervalId = window.setInterval(() => {
//       dispatch(fetchUnreadNotificationCountThunk());
//     }, 60000);

//     return () => window.clearInterval(intervalId);
//   }, [dispatch, isAuthenticated, user?._id, user?.id]);
// Fetch unread count and periodically refresh it.
const userId = user?._id || user?.id;

useEffect(() => {
  if (!isAuthenticated || !userId) {
    return undefined;
  }

  dispatch(fetchUnreadNotificationCountThunk());

  const intervalId = window.setInterval(() => {
    dispatch(fetchUnreadNotificationCountThunk());
  }, 60000);

  return () => window.clearInterval(intervalId);
}, [dispatch, isAuthenticated, userId]);

  // Close dropdown when clicking outside.
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutsideClick = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const handleToggle = () => {
    const nextOpen = !isOpen;

    setIsOpen(nextOpen);

    if (nextOpen) {
      dispatch(fetchNotificationsThunk({ page: 1, limit: 10 }));
      dispatch(fetchUnreadNotificationCountThunk());
    }
  };

  const handleNotificationClick = async (notification) => {
    const applicationId = getId(notification.application);
    const jobId = getId(notification.job);

    if (!applicationId) return;

    if (!notification.isRead) {
      dispatch(markNotificationAsReadThunk(notification._id));
    }

    setIsOpen(false);

    if (user?.role === "APPLICANT") {
      navigate(`/applicant/applications/${applicationId}`);
      return;
    }

    if (user?.role === "RECRUITER" && jobId) {
      navigate(
        `/recruiter/jobs/${jobId}/applications/${applicationId}`
      );
      return;
    }

    if (user?.role === "RECRUITER") {
      navigate("/recruiter/jobs");
    }
  };

  const handleMarkAllRead = () => {
    if (unreadCount > 0 && !isMarkingAllRead) {
      dispatch(markAllNotificationsAsReadThunk());
    }
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  const displayCount = unreadCount > 99 ? "99+" : unreadCount;

  return (
    <div
      className="th-notification-container"
      ref={containerRef}
    >
      <button
        type="button"
        className="th-notification-trigger"
        onClick={handleToggle}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        title="Notifications"
      >
        <i className="bi bi-bell" aria-hidden="true" />

        {unreadCount > 0 && (
          <span className="th-notification-badge">
            {displayCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          className="th-notification-dropdown"
          role="dialog"
          aria-label="Notifications"
        >
          <div className="th-notification-header">
            <div>
              <h6>Notifications</h6>
              <p>
                {unreadCount > 0
                  ? `${unreadCount} unread notification${
                      unreadCount === 1 ? "" : "s"
                    }`
                  : "You're all caught up"}
              </p>
            </div>

            <button
              type="button"
              className="th-notification-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close notifications"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>

          {unreadCount > 0 && (
            <div className="th-notification-toolbar">
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={isMarkingAllRead}
              >
                {isMarkingAllRead ? "Updating..." : "Mark all as read"}
              </button>
            </div>
          )}

          <div className="th-notification-list">
            {isLoading && notifications.length === 0 ? (
              <div className="th-notification-state">
                <span className="spinner-border spinner-border-sm" />
                <span>Loading notifications...</span>
              </div>
            ) : error && notifications.length === 0 ? (
              <div className="th-notification-state th-notification-error">
                <i className="bi bi-exclamation-circle" />
                <span>{error}</span>

                <button
                  type="button"
                  onClick={() =>
                    dispatch(
                      fetchNotificationsThunk({ page: 1, limit: 10 })
                    )
                  }
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="th-notification-state">
                <i className="bi bi-bell-slash" />
                <strong>No notifications yet</strong>
                <span>
                  Updates about your applications will appear here.
                </span>
              </div>
            ) : (
              notifications.map((notification) => {
                const isUpdating = updatingIds.includes(notification._id);

                return (
                  <button
                    type="button"
                    key={notification._id}
                    className={`th-notification-item ${
                      notification.isRead
                        ? ""
                        : "th-notification-item-unread"
                    }`}
                    onClick={() =>
                      handleNotificationClick(notification)
                    }
                    disabled={isUpdating}
                  >
                    <span className="th-notification-item-icon">
                      <i
                        className={`bi ${
                          notification.type === "APPLICATION_RECEIVED"
                            ? "bi-person-plus"
                            : notification.type === "APPLICATION_STATUS_UPDATED"
                              ? "bi-arrow-left-right"
                              : "bi-stars"
                        }`}
                      />
                    </span>

                    <span className="th-notification-item-content">
                      <span className="th-notification-item-title">
                        {notification.title}
                      </span>

                      <span className="th-notification-item-message">
                        {notification.message}
                      </span>

                      <span className="th-notification-item-date">
                        {formatNotificationDate(notification.createdAt)}
                      </span>
                    </span>

                    {!notification.isRead && (
                      <span
                        className="th-notification-unread-dot"
                        aria-label="Unread"
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {notifications.length > 0 && (
            <div className="th-notification-footer">
              <span>
                Showing {notifications.length} recent notifications
              </span>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default NotificationBell;
