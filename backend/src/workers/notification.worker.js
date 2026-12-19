
// import { Worker } from "bullmq";
// import IORedis from "ioredis";

// import { env } from "../config/env.js";
// import connectDB  from "../config/db.js";
// import { NOTIFICATION_QUEUE_NAME } from "../config/queue.constants.js";

// import Application from "../models/Application.js";
// import ApplicationStatusHistory from "../models/ApplicationStatusHistory.js";


// import { createNotification } from "../services/notification.service.js";

// let worker = null;
// let workerConnection = null;

// const getStatusLabel = (status) => {
//   const labels = {
//     PENDING: "Pending",
//     SHORTLISTED: "Shortlisted",
//     REJECTED: "Rejected",
//     WITHDRAWN: "Withdrawn",
//   };

//   return labels[status] || status;
// };

// // Handles notifications when an applicant submits an application.
// const processApplicationReceived = async (applicationId) => {
//   const application = await Application.findById(applicationId)
//     .populate("applicant", "name")
//     .populate("job", "title")
//     .lean();

//   if (!application) {
//     throw new Error(`Application not found: ${applicationId}`);
//   }

//   if (!application.applicant || !application.job) {
//     throw new Error("Application applicant or job information is missing.");
//   }

//   return createNotification({
//     eventId: `application-received:${application._id}`,
//     recipient: application.recruiter,
//     sender: application.applicant._id,
//     application: application._id,
//     job: application.job._id,
//     type: "APPLICATION_RECEIVED",
//     title: "New application received",
//     message: `${application.applicant.name || "An applicant"} applied for ${application.job.title}.`,
//   });
// };

// // Handles notifications when a recruiter changes application status.
// const processApplicationStatusUpdated = async (statusHistoryId) => {
//   const statusChange = await ApplicationStatusHistory.findById(
//     statusHistoryId
//   ).lean();

//   if (!statusChange) {
//     throw new Error(`Status history not found: ${statusHistoryId}`);
//   }

//   // This notification is specifically for recruiter-originated changes.
//   if (statusChange.actorRole !== "RECRUITER") {
//     throw new Error("Expected a recruiter-originated status change.");
//   }

//   const previousStatus = statusChange.previousStatus
//     ? getStatusLabel(statusChange.previousStatus)
//     : "Not set";

//   const newStatus = getStatusLabel(statusChange.newStatus);

//   const recruiterMessage = statusChange.message?.trim();

//   const notificationMessage = recruiterMessage
//     ? `Your application status changed from ${previousStatus} to ${newStatus}. Recruiter message: ${recruiterMessage}`
//     : `Your application status changed from ${previousStatus} to ${newStatus}.`;

//   return createNotification({
//     eventId: `application-status:${statusChange._id}`,
//     recipient: statusChange.applicant,
//     sender: statusChange.recruiter,
//     application: statusChange.application,
//     job: statusChange.job,
//     type: "APPLICATION_STATUS_UPDATED",
//     title: "Application status updated",
//     message: notificationMessage,
//   });
// };

// const processNotificationJob = async (job) => {
//   switch (job.name) {
//     case "application-received":
//       return processApplicationReceived(job.data.applicationId);

//     case "application-status-updated":
//       return processApplicationStatusUpdated(job.data.statusHistoryId);

//     default:
//       throw new Error(`Unknown notification job: ${job.name}`);
//   }
// };

// // Start the worker only after MongoDB is connected.
// export const startNotificationWorker = async () => {
//   if (worker) {
//     return worker;
//   }

//   if (!env.REDIS_URL) {
//     throw new Error("REDIS_URL is not configured.");
//   }

//   await connectDB();

//   workerConnection = new IORedis(env.REDIS_URL, {
//     maxRetriesPerRequest: null,
//   });

//   worker = new Worker(
//     NOTIFICATION_QUEUE_NAME,
//     processNotificationJob,
//     {
//       connection: workerConnection,
//       concurrency: 5,
//     }
//   );

//   worker.on("completed", (job) => {
//     console.log(`Notification job completed: ${job.id}`);
//   });

//   worker.on("failed", (job, error) => {
//     console.error(
//       `Notification job failed: ${job?.id}`,
//       error.message
//     );
//   });

//   worker.on("error", (error) => {
//     console.error("Notification worker error:", error);
//   });

//   console.log("TalentHub notification worker started.");

//   return worker;
// };

// // Gracefully close the worker and its Redis connection.
// export const closeNotificationWorker = async () => {
//   if (worker) {
//     await worker.close();
//     worker = null;
//   }

//   if (workerConnection) {
//     await workerConnection.quit();
//     workerConnection = null;
//   }

//   console.log("Notification worker stopped.");
// };
// -----------------------------------------------------------


import { Worker } from "bullmq";
import IORedis from "ioredis";

import { env } from "../config/env.js";
import connectDB from "../config/db.js";
import { NOTIFICATION_QUEUE_NAME } from "../config/queue.constants.js";

import Application from "../models/Application.js";
import ApplicationStatusHistory from "../models/ApplicationStatusHistory.js";

import { createNotification } from "../services/notification.service.js";

let worker = null;
let workerConnection = null;

const getStatusLabel = (status) => {
  const labels = {
    PENDING: "Pending",
    SHORTLISTED: "Shortlisted",
    REJECTED: "Rejected",
    WITHDRAWN: "Withdrawn",
  };

  return labels[status] || status;
};

// Handles notifications when an applicant submits an application.
const processApplicationReceived = async (applicationId) => {
  const application = await Application.findById(applicationId)
    .populate("applicant", "name")
    .populate("job", "title")
    .lean();

  if (!application) {
    throw new Error(`Application not found: ${applicationId}`);
  }

  if (
    !application.applicant ||
    !application.job ||
    !application.recruiter
  ) {
    throw new Error(
      "Application applicant, recruiter, or job information is missing."
    );
  }

  return createNotification({
    eventId: `application-received:${application._id}`,
    recipient: application.recruiter,
    sender: application.applicant._id,
    application: application._id,
    job: application.job._id,
    type: "APPLICATION_RECEIVED",
    title: "New application received",
    message: `${application.applicant.name || "An applicant"} applied for ${application.job.title}.`,
  });
};

// Handles notifications when a recruiter changes application status.
const processApplicationStatusUpdated = async (statusHistoryId) => {
  const statusChange = await ApplicationStatusHistory.findById(
    statusHistoryId
  ).lean();

  if (!statusChange) {
    throw new Error(`Status history not found: ${statusHistoryId}`);
  }

  if (statusChange.actorRole !== "RECRUITER") {
    throw new Error("Expected a recruiter-originated status change.");
  }

  if (
    !statusChange.applicant ||
    !statusChange.recruiter ||
    !statusChange.application ||
    !statusChange.job
  ) {
    throw new Error("Status history is missing required references.");
  }

  const previousStatus = statusChange.previousStatus
    ? getStatusLabel(statusChange.previousStatus)
    : "Not set";

  const newStatus = getStatusLabel(statusChange.newStatus);

  const recruiterMessage = statusChange.message?.trim();

  const notificationMessage = recruiterMessage
    ? `Your application status changed from ${previousStatus} to ${newStatus}. Recruiter message: ${recruiterMessage}`
    : `Your application status changed from ${previousStatus} to ${newStatus}.`;

  return createNotification({
    eventId: `application-status:${statusChange._id}`,
    recipient: statusChange.applicant,
    sender: statusChange.recruiter,
    application: statusChange.application,
    job: statusChange.job,
    type: "APPLICATION_STATUS_UPDATED",
    title: "Application status updated",
    message: notificationMessage,
  });
};

// Routes BullMQ jobs to their respective handlers.
const processNotificationJob = async (job) => {
  switch (job.name) {
    case "application-received":
      return processApplicationReceived(job.data.applicationId);

    case "application-status-updated":
      return processApplicationStatusUpdated(job.data.statusHistoryId);

    default:
      throw new Error(`Unknown notification job: ${job.name}`);
  }
};

// Start the worker only after MongoDB is connected.
export const startNotificationWorker = async () => {
  if (worker) {
    return worker;
  }

  if (!env.REDIS_URL) {
    throw new Error("REDIS_URL is not configured.");
  }

  await connectDB();

  workerConnection = new IORedis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
  });

  worker = new Worker(
    NOTIFICATION_QUEUE_NAME,
    processNotificationJob,
    {
      connection: workerConnection,
      concurrency: 5,
    }
  );

  worker.on("completed", (job) => {
    console.log(`Notification job completed: ${job.id}`);
  });

  worker.on("failed", (job, error) => {
    console.error(
      `Notification job failed: ${job?.id}`,
      error.message
    );
  });

  worker.on("error", (error) => {
    console.error("Notification worker error:", error);
  });

  console.log("TalentHub notification worker started.");

  return worker;
};

// Gracefully close the worker and its Redis connection.
export const closeNotificationWorker = async () => {
  if (worker) {
    await worker.close();
    worker = null;
  }

  if (workerConnection) {
    await workerConnection.quit();
    workerConnection = null;
  }

  console.log("Notification worker stopped.");
};
