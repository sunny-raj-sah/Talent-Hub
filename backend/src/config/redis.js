
import { createClient } from "redis";
import { env } from "./env.js";

let redisClient = null;
let redisConnectionPromise = null;

export const connectRedis = async () => {
  if (!env.REDIS_URL) {
    console.warn("Redis URL not configured. Cache will remain disabled.");
    return null;
  }

  if (redisClient?.isReady) {
    return redisClient;
  }

  if (redisConnectionPromise) {
    return redisConnectionPromise;
  }

  redisClient = createClient({
    url: env.REDIS_URL,
    socket: {
      reconnectStrategy: (retries) => {
        if (retries > 10) {
          console.error("Redis reconnection attempts exhausted.");
          return new Error("Redis reconnection limit reached.");
        }

        return Math.min(retries * 500, 5000);
      },
    },
  });

  redisClient.on("error", (error) => {
    console.error("Redis connection error:", error.message);
  });

  redisClient.on("ready", () => {
    console.log("Redis connection established.");
  });

  redisClient.on("reconnecting", () => {
    console.warn("Redis reconnecting...");
  });

  redisConnectionPromise = redisClient
    .connect()
    .then(() => redisClient)
    .catch((error) => {
      console.error("Redis connection failed:", error.message);
      redisClient = null;
      return null;
    })
    .finally(() => {
      redisConnectionPromise = null;
    });

  return redisConnectionPromise;
};

export const getRedisClient = () => {
  if (!redisClient?.isReady) {
    return null;
  }

  return redisClient;
};

export const disconnectRedis = async () => {
  if (!redisClient) {
    return;
  }

  const client = redisClient;
  redisClient = null;

  if (client.isOpen) {
    await client.quit();
  }
};
