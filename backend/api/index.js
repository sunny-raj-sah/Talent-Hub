 
import app from "../src/app.js";

import connectDB from "../src/config/db.js";
import { connectRedis } from "../src/config/redis.js";
import "../src/config/queue.js";

// Reuse initialization across requests handled by the same
// warm Vercel function instance.
let initializationPromise = null;

const initializeServices = async () => {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      // MongoDB is required before handling API requests.
      await connectDB();

      // Redis is optional. Its failure must not stop TalentHub.
      try {
        await connectRedis();
      } catch (error) {
        console.error(
          "Redis initialization failed:",
          error.message
        );
      }
    })().catch((error) => {
      // Allow another request to retry if required initialization fails.
      initializationPromise = null;
      throw error;
    });
  }

  return initializationPromise;
};

const handler = async (req, res) => {
  try {
    await initializeServices();

    return app(req, res);
  } catch (error) {
    console.error("TalentHub initialization failed:", error);

    return res.status(500).json({
      success: false,
      message: "Server initialization failed.",
    });
  }
};

export default handler;
