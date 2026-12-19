 

import { dispatchPendingOutboxEvents } from "./outbox.service.js";

const DISPATCH_INTERVAL_MS = 5000;

let dispatcherTimer = null;
let dispatchPromise = null;

const runDispatchCycle = () => {
  // Prevent overlapping dispatch cycles in this process.
  if (dispatchPromise) {
    return dispatchPromise;
  }

  dispatchPromise = (async () => {
    try {
      const result = await dispatchPendingOutboxEvents();

      if (result.processed > 0 || result.failed > 0) {
        console.log("Outbox dispatch result:", result);
      }
    } catch (error) {
      console.error("Outbox dispatcher error:", error);
    }
  })().finally(() => {
    dispatchPromise = null;
  });

  return dispatchPromise;
};

export const startOutboxDispatcher = () => {
  if (dispatcherTimer) {
    return;
  }

  console.log("Outbox dispatcher started.");

  // Process existing events immediately.
  void runDispatchCycle();

  dispatcherTimer = setInterval(() => {
    void runDispatchCycle();
  }, DISPATCH_INTERVAL_MS);
};

export const stopOutboxDispatcher = async () => {
  if (dispatcherTimer) {
    clearInterval(dispatcherTimer);
    dispatcherTimer = null;
  }

  // Wait for any active dispatch cycle to finish.
  if (dispatchPromise) {
    await dispatchPromise;
  }

  console.log("Outbox dispatcher stopped.");
};
