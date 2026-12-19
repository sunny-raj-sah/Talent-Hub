
import { aiInsightsQueue } from "../config/queue.js";

const ensureQueueAvailable = () => {
  if (!aiInsightsQueue) {
    throw new Error(
      "AI insights queue is unavailable. Check Redis configuration."
    );
  }
};

// Queue the first AI insights generation for an application.
export const queueAIInsightsGeneration = async (
  applicationId,
  recruiterId,
  requestId
) => {
  ensureQueueAvailable();

  const job = await aiInsightsQueue.add(
    "generate-ai-insights",
    {
      applicationId: String(applicationId),
      recruiterId: String(recruiterId),
      requestId: String(requestId),
      operation: "GENERATE",
    },
    {
      jobId: `ai-insights-generate-${requestId}`,
    }
  );

  return job;
};

// Queue a refresh using the latest applicant information.
export const queueAIInsightsRefresh = async (
  applicationId,
  recruiterId,
  requestId
) => {
  ensureQueueAvailable();

  const job = await aiInsightsQueue.add(
    "refresh-ai-insights",
    {
      applicationId: String(applicationId),
      recruiterId: String(recruiterId),
      requestId: String(requestId),
      operation: "REFRESH",
    },
    {
      jobId: `ai-insights-refresh-${requestId}`,
    }
  );

  return job;
};
