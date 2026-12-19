
// import { Queue } from "bullmq";
// import IORedis from "ioredis";

// import { env } from "./env.js";


// import { NOTIFICATION_QUEUE_NAME } from "./queue.constants.js";


// let queueConnection = null;
// let notificationQueue = null;

// if (env.REDIS_URL) {
//   // Separate Redis connection for BullMQ producers.
//   queueConnection = new IORedis(env.REDIS_URL, {
//     maxRetriesPerRequest: 1,
//     enableOfflineQueue: false,
//   });

//   queueConnection.on("connect", () => {
//     console.log("BullMQ Redis connection established.");
//   });

//   queueConnection.on("error", (error) => {
//     console.error("BullMQ Redis connection error:", error.message);
//   });

//   notificationQueue = new Queue(NOTIFICATION_QUEUE_NAME, {
//     connection: queueConnection,

//     defaultJobOptions: {
//       // Retry failed jobs up to three attempts.
//       attempts: 3,

//       // Wait longer between repeated failures.
//       backoff: {
//         type: "exponential",
//         delay: 1000,
//       },

//       // Retain recent completed jobs for monitoring.
//       removeOnComplete: {
//         age: 24 * 60 * 60,
//         count: 1000,
//       },

//       // Retain failed jobs for investigation.
//       removeOnFail: {
//         age: 7 * 24 * 60 * 60,
//       },
//     },
//   });

//   notificationQueue.on("error", (error) => {
//     console.error("Notification queue error:", error.message);
//   });
// } else {
//   console.warn(
//     "REDIS_URL not configured. BullMQ notification queue is disabled."
//   );
// }

// export { notificationQueue };

// // Gracefully close BullMQ resources.
// export const disconnectQueue = async () => {
//   if (notificationQueue) {
//     await notificationQueue.close();
//     notificationQueue = null;
//   }

//   if (queueConnection && queueConnection.status !== "end") {
//     await queueConnection.quit();
//     queueConnection = null;
//   }

//   console.log("BullMQ queue connection closed.");
// };

// export { NOTIFICATION_QUEUE_NAME };
// -----------------------=================================================


import { Queue } from "bullmq";
import IORedis from "ioredis";

import { env } from "./env.js";

import {
  NOTIFICATION_QUEUE_NAME,
  AI_INSIGHTS_QUEUE_NAME,
} from "./queue.constants.js";

let queueConnection = null;

let notificationQueue = null;
let aiInsightsQueue = null;

if (env.REDIS_URL) {
  // Shared producer connection for both independent queues.
  queueConnection = new IORedis(env.REDIS_URL, {
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
  });

  queueConnection.on("connect", () => {
    console.log("BullMQ Redis connection established.");
  });

  queueConnection.on("error", (error) => {
    console.error("BullMQ Redis connection error:", error.message);
  });

  // Application notification queue.
  notificationQueue = new Queue(NOTIFICATION_QUEUE_NAME, {
    connection: queueConnection,

    defaultJobOptions: {
      attempts: 3,

      backoff: {
        type: "exponential",
        delay: 1000,
      },

      removeOnComplete: {
        age: 24 * 60 * 60,
        count: 1000,
      },

      removeOnFail: {
        age: 7 * 24 * 60 * 60,
      },
    },
  });

  notificationQueue.on("error", (error) => {
    console.error("Notification queue error:", error.message);
  });

  // AI applicant insights queue.
  aiInsightsQueue = new Queue(AI_INSIGHTS_QUEUE_NAME, {
    connection: queueConnection,

    defaultJobOptions: {
      // Allow retries for temporary Groq/network failures.
      attempts: 3,

      backoff: {
        type: "exponential",
        delay: 5000,
      },

      removeOnComplete: {
        age: 24 * 60 * 60,
        count: 500,
      },

      removeOnFail: {
        age: 7 * 24 * 60 * 60,
      },
    },
  });

  aiInsightsQueue.on("error", (error) => {
    console.error("AI insights queue error:", error.message);
  });
} else {
  console.warn(
    "REDIS_URL not configured. BullMQ queues are disabled."
  );
}

export {
  notificationQueue,
  aiInsightsQueue,
  NOTIFICATION_QUEUE_NAME,
  AI_INSIGHTS_QUEUE_NAME,
};

// Gracefully close all BullMQ producer resources.
export const disconnectQueue = async () => {
  if (notificationQueue) {
    await notificationQueue.close();
    notificationQueue = null;
  }

  if (aiInsightsQueue) {
    await aiInsightsQueue.close();
    aiInsightsQueue = null;
  }

  if (queueConnection && queueConnection.status !== "end") {
    await queueConnection.quit();
    queueConnection = null;
  }

  console.log("BullMQ queues and producer connection closed.");
};
