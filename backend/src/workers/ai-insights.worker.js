
import { Worker , UnrecoverableError} from "bullmq";
import IORedis from "ioredis";

import { env } from "../config/env.js";
import { AI_INSIGHTS_QUEUE_NAME } from "../config/queue.constants.js";
import connectDB  from "../config/db.js";

import {
  processAIApplicantInsights,
   SupersededAIInsightsError,
} from "../services/ai-applicant-insights.service.js";

let aiInsightsWorker = null;
let workerConnection = null;

// const processAIInsightsJob = async (job) => {
//   const {
//     applicationId,
//     recruiterId,
//     requestId,
//     operation,
//   } = job.data;

//   if (
//     !applicationId ||
//     !recruiterId ||
//     !requestId ||
//     !["GENERATE", "REFRESH"].includes(operation)
//   ) {
//     throw new Error("Invalid AI insights job payload.");
//   }

//   console.log(
//     `Processing AI insights ${operation} job:`,
//     job.id
//   );

//   return processAIApplicantInsights({
//     applicationId,
//     recruiterId,
//     requestId,
//   });
// };

const processAIInsightsJob = async (job) => {
  const {
    applicationId,
    recruiterId,
    requestId,
    operation,
  } = job.data;

  if (
    !applicationId ||
    !recruiterId ||
    !requestId ||
    !["GENERATE", "REFRESH"].includes(operation)
  ) {
    // const error = new Error("Invalid AI insights job payload.");
    // error.name = "UnrecoverableError";
    // throw error;
    throw new UnrecoverableError(
  "Invalid AI insights job payload."
);
  }

  console.log(
    `Processing AI insights ${operation} job:`,
    job.id
  );

  try {
    return await processAIApplicantInsights({
      applicationId,
      recruiterId,
      requestId,
    });
  } catch (error) {
    if (error instanceof SupersededAIInsightsError) {
      const { UnrecoverableError } = await import("bullmq");

      throw new UnrecoverableError(error.message);
    }

    throw error;
  }
};

export const startAIInsightsWorker = async () => {
  if (aiInsightsWorker) {
    return aiInsightsWorker;
  }

  if (!env.REDIS_URL) {
    throw new Error(
      "REDIS_URL is required to start the AI insights worker."
    );
  }

  await connectDB();

  workerConnection = new IORedis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
  });

  aiInsightsWorker = new Worker(
    AI_INSIGHTS_QUEUE_NAME,
    processAIInsightsJob,
    {
      connection: workerConnection,
      concurrency: 2,
    }
  );

  aiInsightsWorker.on("completed", (job) => {
    console.log(`AI insights job completed: ${job.id}`);
  });

  aiInsightsWorker.on("failed", (job, error) => {
    console.error(
      `AI insights job failed: ${job?.id}`,
      error.message
    );
  });

  aiInsightsWorker.on("error", (error) => {
    console.error("AI insights worker error:", error);
  });

  console.log("TalentHub AI insights worker started.");

  return aiInsightsWorker;
};

export const closeAIInsightsWorker = async () => {
  if (aiInsightsWorker) {
    await aiInsightsWorker.close();
    aiInsightsWorker = null;
  }

  if (workerConnection) {
    await workerConnection.quit();
    workerConnection = null;
  }
};
