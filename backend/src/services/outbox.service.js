 
import OutboxEvent from "../models/OutboxEvent.js";

import {
  queueApplicationReceivedNotification,
  queueApplicationStatusNotification,
} from "../jobs/notification.job.js";

const LOCK_TIMEOUT_MS = 5 * 60 * 1000;

// Publish one outbox event to BullMQ.
const publishOutboxEvent = async (event) => {
  switch (event.eventType) {
    case "APPLICATION_RECEIVED":
      return queueApplicationReceivedNotification(
        event.payload.applicationId
      );

    case "APPLICATION_STATUS_UPDATED":
      return queueApplicationStatusNotification(
        event.payload.statusHistoryId
      );

    default:
      throw new Error(`Unsupported outbox event: ${event.eventType}`);
  }
};

// Atomically claim one pending event or recover a stale lock.
const claimOutboxEvent = async () => {
  const staleLockTime = new Date(Date.now() - LOCK_TIMEOUT_MS);

  return OutboxEvent.findOneAndUpdate(
    {
      $or: [
        { status: "PENDING" },
        {
          status: "PROCESSING",
          lockedAt: { $lt: staleLockTime },
        },
      ],
    },
    {
      $set: {
        status: "PROCESSING",
        lockedAt: new Date(),
      },
      $inc: {
        attempts: 1,
      },
    },
    {
      returnDocument: "after",
      sort: { createdAt: 1 },
    }
  ).lean();
};

// Dispatch pending events until none remain or one fails.
export const dispatchPendingOutboxEvents = async () => {
  let processed = 0;
  let failed = 0;

  while (true) {
    const event = await claimOutboxEvent();

    if (!event) {
      break;
    }

    try {
      await publishOutboxEvent(event);

      const result = await OutboxEvent.updateOne(
        {
          _id: event._id,
          status: "PROCESSING",
          lockedAt: event.lockedAt,
        },
        {
          $set: {
            status: "PROCESSED",
            processedAt: new Date(),
            lastError: "",
            lockedAt: null,
          },
        }
      );

      if (result.matchedCount === 0) {
        console.warn(
          `Outbox event lock was lost before completion: ${event.eventId}`
        );
        continue;
      }

      processed += 1;
    } catch (error) {
      try {
        await OutboxEvent.updateOne(
          {
            _id: event._id,
            status: "PROCESSING",
            lockedAt: event.lockedAt,
          },
          {
            $set: {
              status: "PENDING",
              lastError: error.message,
              lockedAt: null,
            },
          }
        );
      } catch (updateError) {
        console.error(
          `Failed to reset outbox event: ${event.eventId}`,
          updateError.message
        );
      }

      failed += 1;

      console.error(
        `Outbox event dispatch failed: ${event.eventId}`,
        error.message
      );

      // Stop this cycle to avoid immediately retrying the same event.
      break;
    }
  }

  return { processed, failed };
};
