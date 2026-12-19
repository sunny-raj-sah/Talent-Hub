
import { notificationQueue } from "../config/queue.js";

const ensureQueueAvailable = () => {
  if (!notificationQueue) {
    throw new Error(
      "Notification queue is unavailable. Check Redis configuration."
    );
  }
};

// Queue a notification when an applicant submits an application.
export const queueApplicationReceivedNotification = async (
  applicationId
) => {
  ensureQueueAvailable();

  const job = await notificationQueue.add(
    "application-received",
    {
      applicationId: String(applicationId),
    },
    {
      jobId: `application-received-${applicationId}`,
    }
  );

  return job;
};

// Queue a notification when a recruiter changes application status.
export const queueApplicationStatusNotification = async (
  statusHistoryId
) => {
  ensureQueueAvailable();

  const job = await notificationQueue.add(
    "application-status-updated",
    {
      statusHistoryId: String(statusHistoryId),
    },
    {
      jobId: `application-status-${statusHistoryId}`,
    }
  );

  return job;
};
