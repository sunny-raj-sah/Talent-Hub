 
import mongoose from "mongoose";

import {
  startNotificationWorker,
  closeNotificationWorker,
} from "./workers/notification.worker.js";

import {
  startAIInsightsWorker,
  closeAIInsightsWorker,
} from "./workers/ai-insights.worker.js";

import {
  startOutboxDispatcher,
  stopOutboxDispatcher,
} from "./services/outbox-dispatcher.service.js";

let isShuttingDown = false;

const startWorkerProcess = async () => {
  try {
    // Start the notification processing worker.
    await startNotificationWorker();

    // Start the AI applicant insights worker.
    await startAIInsightsWorker();

    // Start publishing pending MongoDB outbox events to BullMQ.
    startOutboxDispatcher();

    console.log("TalentHub background worker is running.");
  } catch (error) {
    console.error("Background worker startup failed:", error);

    await shutdown("STARTUP_FAILURE", 1);
  }
};

const shutdown = async (signal, exitCode = 0) => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  console.log(`Worker shutdown initiated: ${signal}`);

  // Stop new outbox dispatch cycles and wait for
  // any currently running cycle to finish.
  try {
    await stopOutboxDispatcher();
  } catch (error) {
    console.error("Outbox dispatcher shutdown error:", error);
    exitCode = 1;
  }

  // Close the AI Insights worker and its Redis connection.
  try {
    await closeAIInsightsWorker();
  } catch (error) {
    console.error("AI Insights worker shutdown error:", error);
    exitCode = 1;
  }

  // Close the notification worker and its Redis connection.
  try {
    await closeNotificationWorker();
  } catch (error) {
    console.error("Notification worker shutdown error:", error);
    exitCode = 1;
  }

  // Disconnect MongoDB after all workers have stopped.
  try {
    await mongoose.disconnect();
    console.log("Worker and MongoDB disconnected.");
  } catch (error) {
    console.error("MongoDB shutdown error:", error);
    exitCode = 1;
  }

  // The worker process does not own the API producer queue.
  process.exit(exitCode);
};

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

startWorkerProcess();
